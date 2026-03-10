/**
 * Comprime una imagen usando Canvas: redimensiona manteniendo proporción
 * y devuelve un Blob JPEG con calidad 0.7 (reduce ~5MB a ~30-50KB).
 * @param {File|Blob} archivo - Imagen original
 * @param {number} maxWidth - Ancho/alto máximo en píxeles (por defecto 400)
 * @returns {Promise<Blob>} Blob tipo image/jpeg
 */
export const comprimirImagen = (archivo, maxWidth = 400) => {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(archivo);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(url);

      let width = img.width;
      let height = img.height;

      if (width <= maxWidth && height <= maxWidth) {
        width = img.width;
        height = img.height;
      } else if (width > height) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      } else {
        width = Math.round((width * maxWidth) / height);
        height = maxWidth;
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error("Error al generar el Blob"));
          }
        },
        "image/jpeg",
        0.7
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Error al cargar la imagen"));
    };

    img.src = url;
  });
};
