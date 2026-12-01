/* Les images viennent d'URLs saisies dans l'admin (Cloudinary, etc.) : on garde <img> pour accepter tout hébergeur. */
/* eslint-disable @next/next/no-img-element */
export function ProductImage({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  if (!src)
    return (
      <div className={`flex items-center justify-center bg-[color-mix(in_oklab,var(--accent)_10%,var(--bg))] text-xs text-muted ${className}`}>
        Photo à venir
      </div>
    );
  return <img src={src} alt={alt} loading="lazy" className={`object-cover ${className}`} />;
}
