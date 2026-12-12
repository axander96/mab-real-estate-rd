interface ContactEmail {
  name: string;
  email: string;
  phone: string;
  reason: string;
  message: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export async function submitContactEmail(contact: ContactEmail): Promise<void> {
  const response = await fetch('https://formsubmit.co/ajax/contacto@mabrealestaterd.com', {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      _url: new URL('/contacto', window.location.origin).toString(),
      _subject: contact.reason,
      _template: 'box',
      _replyto: contact.email,
      'Nombre completo': contact.name,
      'Correo electrónico': contact.email,
      'Teléfono de contacto': contact.phone,
      'Motivo de contacto': contact.reason,
      Mensaje: contact.message,
    }),
  });
  const result: unknown = await response.json().catch(() => null);
  const accepted = isRecord(result) && (result.success === true || result.success === 'true');
  if (!response.ok || !accepted) {
    const error = isRecord(result) && typeof result.error === 'string' ? result.error : '';
    const message = isRecord(result) && typeof result.message === 'string' ? result.message : '';
    throw new Error((message || error || `Respuesta HTTP ${response.status}`).slice(0, 240));
  }
}
