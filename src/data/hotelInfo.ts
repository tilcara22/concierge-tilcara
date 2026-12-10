/**
 * Este archivo actúa como tu "Excel" o base de datos.
 * Aquí puedes cargar toda la información relevante del hotel y la zona.
 */

export const hotelInfo = {
  nombre: "Hotel Boutique Tilcara",
  ubicación: "Tilcara, Jujuy, Argentina",
  servicios: [
    {
      nombre: "Desayuno Regional",
      horario: "07:30 a 10:30",
      descripcion: "Incluye panes caseros, dulces de la zona y frutas de estación."
    },
    {
      nombre: "Wi-Fi",
      descripcion: "Gratuito en todas las áreas del hotel. Red: Hotel_Tilcara_Guest / Clave: tilcara2024"
    },
    {
      nombre: "Check-in / Check-out",
      descripcion: "Check-in a partir de las 14:00. Check-out hasta las 11:00."
    }
  ],
  recomendaciones: [
    {
      lugar: "Pucará de Tilcara",
      distancia: "A 15 minutos caminando",
      descripcion: "Sitio arqueológico imperdible con vistas panorámicas de la quebrada."
    },
    {
      lugar: "Garganta del Diablo",
      distancia: "A 1 hora de caminata o 15 min en auto",
      descripcion: "Una cascada impresionante entre formaciones rocosas."
    },
    {
      lugar: "Mercado Municipal",
      descripcion: "Ideal para probar comidas típicas como empanadas y tamales."
    }
  ],
  contactos: {
    recepcion: "Interno 100",
    whatsapp: "+54 9 388 123-4567",
    emergencias: "107 (Hospital de Tilcara)"
  }
};
