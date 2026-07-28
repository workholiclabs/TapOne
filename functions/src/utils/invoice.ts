import { db, COLLECTIONS } from '../config';
import * as FirebaseFirestore from 'firebase-admin/firestore';

export async function generateInvoiceNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const counterRef = db.collection(COLLECTIONS.SYSTEM_SETTINGS).doc('invoice_counter');

  const counter = await db.runTransaction(async (tx: FirebaseFirestore.Transaction) => {
    const doc = await tx.get(counterRef);
    const current = doc.exists ? (doc.data()?.count as number) || 0 : 0;
    const next = current + 1;
    tx.set(counterRef, { count: next, year, updatedAt: new Date().toISOString() });
    return next;
  });

  const padded = String(counter).padStart(6, '0');
  return `TAP-${year}-${padded}`;
}
