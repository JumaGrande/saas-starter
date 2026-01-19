import Gallery from "@/components/Gallery";

// 26 imágenes de ejemplo
const images = Array.from({ length: 26 }, (_, i) => ({
  src: `https://picsum.photos/seed/${i + 1}/400/300`,
  alt: `Imagen ${i + 1}`,
}));

export default function GalleryPage() {
  return (
    <Gallery
      images={images}
      itemsPerPage={20}
      title="Galería"
      description="Colección de imágenes de ejemplo"
    />
  );
}
