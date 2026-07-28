import {
  query,
  collection,
  orderBy,
  startAfter,
  limit as firestoreLimit,
  getDocs,
  DocumentData,
  QueryConstraint,
  where,
} from 'firebase/firestore';
import { getFirestoreInstance } from './firebase/config';

export interface PaginationOptions {
  pageSize: number;
  lastDoc?: DocumentData;
  orderByField?: string;
  orderDirection?: 'asc' | 'desc';
}

export interface PaginatedResult<T> {
  data: T[];
  lastDoc: DocumentData | null;
  hasMore: boolean;
  total: number;
}

export interface CursorPaginationOptions {
  pageSize: number;
  cursor?: string;
  orderByField?: string;
  orderDirection?: 'asc' | 'desc';
}

const encodeCursor = (doc: DocumentData): string => {
  return btoa(JSON.stringify(doc.id));
};

const decodeCursor = (cursor: string): string => {
  return JSON.parse(atob(cursor));
};

export async function paginateQuery<T>(
  collectionPath: string,
  options: PaginationOptions,
  ...additionalConstraints: QueryConstraint[]
): Promise<PaginatedResult<T>> {
  const { pageSize, lastDoc, orderByField = 'createdAt', orderDirection = 'desc' } = options;

  const constraints: QueryConstraint[] = [
    orderBy(orderByField, orderDirection),
    firestoreLimit(pageSize + 1),
    ...additionalConstraints,
  ];

  if (lastDoc) {
    constraints.splice(2, 0, startAfter(lastDoc));
  }

  const db = getFirestoreInstance();
  const q = query(collection(db, collectionPath), ...constraints);
  const snapshot = await getDocs(q);

  const data = snapshot.docs.slice(0, pageSize).map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as T[];

  const hasMore = snapshot.docs.length > pageSize;
  const newLastDoc = hasMore ? snapshot.docs[pageSize - 1] : null;

  return {
    data,
    lastDoc: newLastDoc,
    hasMore,
    total: snapshot.size,
  };
}

export async function paginateWithCursor<T>(
  collectionPath: string,
  options: CursorPaginationOptions,
  ...additionalConstraints: QueryConstraint[]
): Promise<PaginatedResult<T> & { nextCursor?: string }> {
  const { pageSize, cursor, orderByField = 'createdAt', orderDirection = 'desc' } = options;

  const constraints: QueryConstraint[] = [
    orderBy(orderByField, orderDirection),
    firestoreLimit(pageSize + 1),
    ...additionalConstraints,
  ];

  if (cursor) {
    const lastId = decodeCursor(cursor);
    constraints.splice(2, 0, startAfter(lastId));
  }

  const db = getFirestoreInstance();
  const q = query(collection(db, collectionPath), ...constraints);
  const snapshot = await getDocs(q);

  const data = snapshot.docs.slice(0, pageSize).map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as T[];

  const hasMore = snapshot.docs.length > pageSize;
  const nextCursor = hasMore ? encodeCursor(snapshot.docs[pageSize - 1]) : undefined;

  return {
    data,
    lastDoc: hasMore ? snapshot.docs[pageSize - 1] : null,
    hasMore,
    total: snapshot.size,
    nextCursor,
  };
}

export async function paginateWithCompositeIndex<T>(
  collectionPath: string,
  filters: { field: string; op: string; value: unknown }[],
  options: PaginationOptions,
): Promise<PaginatedResult<T>> {
  const { pageSize, lastDoc, orderByField = 'createdAt', orderDirection = 'desc' } = options;

  const constraints: QueryConstraint[] = [
    ...filters.map((f) => where(f.field, f.op as never, f.value)),
    orderBy(orderByField, orderDirection),
    firestoreLimit(pageSize + 1),
  ];

  if (lastDoc) {
    constraints.push(startAfter(lastDoc));
  }

  const db = getFirestoreInstance();
  const q = query(collection(db, collectionPath), ...constraints);
  const snapshot = await getDocs(q);

  const data = snapshot.docs.slice(0, pageSize).map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as T[];

  const hasMore = snapshot.docs.length > pageSize;
  const newLastDoc = hasMore ? snapshot.docs[pageSize - 1] : null;

  return {
    data,
    lastDoc: newLastDoc,
    hasMore,
    total: snapshot.size,
  };
}

export interface InfiniteScrollConfig<T> {
  collectionPath: string;
  pageSize: number;
  additionalConstraints?: QueryConstraint[];
  onData?: (data: T[]) => void;
  onError?: (error: Error) => void;
}

export function createInfiniteScrollConfig<T>(config: InfiniteScrollConfig<T>) {
  let lastDoc: DocumentData | null = null;
  let hasMore = true;
  let isLoading = false;
  let data: T[] = [];

  const loadMore = async (): Promise<void> => {
    if (isLoading || !hasMore) return;

    isLoading = true;
    try {
      const result = await paginateQuery<T>(
        config.collectionPath,
        {
          pageSize: config.pageSize,
          lastDoc: lastDoc ?? undefined,
        },
        ...(config.additionalConstraints || []),
      );

      data = [...data, ...result.data];
      lastDoc = result.lastDoc;
      hasMore = result.hasMore;

      config.onData?.(data);
    } catch (error) {
      config.onError?.(error as Error);
    } finally {
      isLoading = false;
    }
  };

  const refresh = async (): Promise<void> => {
    lastDoc = null;
    hasMore = true;
    data = [];

    await loadMore();
  };

  return {
    loadMore,
    refresh,
    getData: () => data,
    getHasMore: () => hasMore,
    getIsLoading: () => isLoading,
  };
}
