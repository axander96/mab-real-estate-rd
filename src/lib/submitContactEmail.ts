interface ContactEmail {
  name: string;
  email: string;
  phone: string;
  reason: string;
  message: string;
}

export async function submitContactEmail(contact: ContactEmail): Promise<void> {
  const response = await fetch('https://formsubmit.co/ajax/contacto@mabrealestaterd.com', {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      _subject: contact.reason,
      _template: 'table',
      _replyto: contact.email,
      Nombre: contact.name,
      Correo: contact.email,
      Teléfono: contact.phone,
      Motivo: contact.reason,
      Mensaje: contact.message,
    }),
  });
  const result = await response.json().catch(() => null) as { success?: unknown } | null;
  if (!response.ok || (result?.success !== true && result?.success !== 'true')) {
    throw new Error('FormSubmit no pudo aceptar la consulta.');
  }
}
