export const sendWhatsApp = (text) => {
  const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank');
};

export const sendWhatsAppMessageClient = sendWhatsApp;

export const generateWhatsAppLink = (text) => `https://wa.me/?text=${encodeURIComponent(text)}`;