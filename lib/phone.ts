/** wa.me link for a Nigerian number like 0801 234 5678 or +234 801 234 5678. */
export function whatsappLink(phone: string) {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = "234" + digits.slice(1);
  return digits.length >= 10 ? `https://wa.me/${digits}` : null;
}
