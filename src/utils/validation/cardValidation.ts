export const validateCard = ({
  name,
  designation,
  company,
  phone,
  email,
}: {
  name: string;
  designation: string;
  company: string;
  phone: string;
  email: string;
}) => {

  if (!name.trim())
    return "Please enter your name.";

  if (!designation.trim())
    return "Please enter designation.";

  if (!company.trim())
    return "Please enter company.";

  if (!phone.trim())
    return "Please enter phone number.";

  if (!email.trim())
    return "Please enter email.";

  return null;
};