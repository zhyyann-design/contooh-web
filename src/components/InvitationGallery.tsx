import { ArrowUpRight } from 'lucide-react';
import { InvitationItem } from '../data/studioData';

interface InvitationGalleryProps {
  items: InvitationItem[];
  onSelectInvitation: (item: InvitationItem) => void;
}

export function InvitationGallery({
  items,
  onSelectInvitation,
}: InvitationGalleryProps) {
  if (items.length === 0) {
    return (
      <div className="py-20 text-center border-t border-b border-[#1B1917]/10">
        <p className="font-serif text-2xl text-[#1B1917]">
          Belum ada desain pada kategori ini.
        </p>
        <p className="mt-2 text-sm text-[#5E5850]">
          Katalog resmi SENORUPA DIGITAL sedang dikurasi dan dapat disesuaikan sesuai tema acara Anda.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 lg:gap-x-10 gap-y-14 lg:gap-y-20 items-start">
      {items.map((item, idx) => {
        // Editorial asymmetric vertical cadence on desktop (inspired by curated art monographs)
        const offsetClass =
          idx % 3 === 1
            ? 'lg:mt-14'
            : idx % 3 === 2
              ? 'lg:mt-6'
              : '';

        const aspectClass =
          item.aspectVariant === 'tall'
            ? 'aspect-[3/4.35]'
            : item.aspectVariant === 'editorial'
              ? 'aspect-[3/4]'
              : 'aspect-[3/4.1]';

        return (
          <article
            key={item.id}
            className={`collection-card group flex flex-col ${offsetClass}`}
          >
            <button
              type="button"
              onClick={() => onSelectInvitation(item)}
              aria-label={`Lihat pratinjau ${item.name} (${item.categoryLabel})`}
              className="text-left w-full focus-visible:rounded-2xl"
            >
              {/* Tall Portrait Invitation Plate */}
              <div
                className={`relative w-full ${aspectClass} overflow-hidden rounded-[20px] bg-[#EFE9DD] border border-[#1B1917]/8`}
              >
                {item.image ? (
                  <>
                    <img
                      src={item.image}
                      alt={item.imageAlt}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="editorial-image-zoom w-full h-full object-cover"
                    />
                    {/* Delicate editorial veil at bottom edge for clear preview readability */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1B1917]/45 via-transparent to-transparent opacity-70 group-hover:opacity-85 transition-opacity duration-300"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between text-[#FBF9F2]">
                      <div>
                        <p className="text-[11px] tracking-[0.16em] uppercase opacity-85">
                          {item.categoryLabel}
                        </p>
                        <p className="font-serif text-2xl sm:text-[26px] leading-tight mt-0.5">
                          {item.name}
                        </p>
                      </div>
                      <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#FBF9F2]/90 text-[#1B1917] shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </div>
                  </>
                ) : (
                  /* Fine-art typographic invitation plate for slots without photo imagery */
                  <div
                    className="editorial-image-zoom w-full h-full flex flex-col justify-between p-7 sm:p-8"
                    style={{
                      backgroundColor: item.paletteSwatches[0],
                      color: item.paletteSwatches[0] === '#2C4359' ? '#FBF9F2' : '#1B1917',
                    }}
                  >
                    <div className="flex items-center justify-between text-[11px] tracking-[0.18em] uppercase opacity-75">
                      <span>{item.categoryLabel}</span>
                      <span>SENORUPA</span>
                    </div>

                    <div className="my-auto py-8 border-t border-b border-current/15 text-center">
                      <p className="text-[11px] tracking-[0.22em] uppercase opacity-70 mb-3">
                        Studi Tipografi
                      </p>
                      <p className="font-serif text-3xl sm:text-4xl font-light leading-tight">
                        {item.name}
                      </p>
                      <div className="mt-6 flex items-center justify-center gap-2" aria-hidden="true">
                        {item.paletteSwatches.map((hex) => (
                          <span
                            key={hex}
                            className="w-3.5 h-3.5 rounded-full border border-current/25"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs opacity-80">
                      <span>Pratinjau Sementara</span>
                      <span className="inline-flex items-center gap-1 font-medium">
                        Buka Detail
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Clean Unboxed Editorial Metadata & Caption */}
              <div className="mt-5 px-0.5">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-serif text-[23px] font-normal text-[#1B1917] group-hover:text-[#7A5E21] transition-colors">
                    {item.name}
                  </h3>
                  <span className="text-[12px] text-[#5E5850] whitespace-nowrap shrink-0">
                    {item.categoryLabel}
                  </span>
                </div>
                <p className="mt-2 text-[14px] leading-[1.6] text-[#5E5850]">
                  {item.shortDescription}
                </p>
                <p className="mt-2.5 text-[11px] tracking-[0.06em] text-[#787066]">
                  {item.slotCode}
                </p>
              </div>
            </button>
          </article>
        );
      })}
    </div>
  );
}
