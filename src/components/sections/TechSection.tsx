const hardware = [
  { name: 'Raspberry Pi 4/5', detail: 'Unit pemroses utama yang menjalankan seluruh program dalam satu perangkat.' },
  { name: 'Pi Camera', detail: 'Menangkap gambar lingkungan di depan pengguna secara langsung.' },
  { name: 'Mikrofon', detail: 'Menerima perintah suara langsung dari pengguna.' },
  { name: 'Speaker / Earphone', detail: 'Menyampaikan peringatan rintangan dan panduan arah melalui audio.' },
  { name: 'Baterai (Power Bank)', detail: 'Sumber daya portabel dengan indikator kapasitas baterai berbasis suara.' },
  { name: 'Tombol Fisik', detail: 'Menyalakan perangkat dan mengaktifkan Mode Darurat.' },
  { name: 'Frame Kacamata', detail: 'Rangka ergonomis tempat pemasangan seluruh komponen.' },
];

const software = [
  { name: 'Python', detail: 'Bahasa pemrograman utama untuk seluruh sistem perangkat.' },
  { name: 'OpenCV', detail: 'Mengolah dan menyiapkan tangkapan gambar dari kamera.' },
  { name: 'YOLO (Versi Nano)', detail: 'Mendeteksi rintangan, tangga, dan objek tujuan secara real-time.' },
  { name: 'OCR', detail: 'Membaca papan nama, rambu, label produk, dan menu makanan.' },
  { name: 'Speech Recognition', detail: 'Mengenali perintah suara pengguna dalam Bahasa Indonesia.' },
  { name: 'Text-to-Speech (TTS)', detail: 'Mengubah hasil deteksi menjadi instruksi suara yang jelas.' },
  { name: 'AI', detail: 'Memproses dan mendeskripsikan informasi lingkungan sekitar.' },
];

function TechSpecColumn({ title, subtitle, items }: {
  title: string;
  subtitle: string;
  items: typeof hardware;
}) {
  return (
    <article className="flex flex-col rounded-[20px] border border-[#e5d9c8] bg-white/90 p-6 sm:p-9 shadow-sm">
      <header className="border-b border-[#e5d9c8] pb-4 mb-1">
        <h3 className="font-serif-editorial text-2xl font-bold text-[#4d2c00]">{title}</h3>
        <p className="mt-1 text-sm text-[#6d5940]">{subtitle}</p>
      </header>
      <dl className="flex-1 divide-y divide-[#efe5d8]">
        {items.map((item) => (
          <div key={item.name} className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-[minmax(148px,37%)_1fr] sm:items-baseline sm:gap-5">
            <dt className="text-[15px] font-bold text-[#261806]">{item.name}</dt>
            <dd className="text-[15px] leading-relaxed text-[#6d5940]">{item.detail}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

export function TechSection() {
  return (
    <section id="tech" aria-labelledby="tech-title" className="scroll-mt-24 border-b border-[#e5d9c8] bg-[#fcfaf6] py-20 sm:py-24">
      <div className="mx-auto max-w-[1200px] space-y-10 px-6 sm:px-10">
        <header className="mx-auto max-w-[720px] space-y-4 text-center">
          <h2 id="tech-title" className="font-serif-editorial text-3xl font-bold leading-tight tracking-tight text-[#261806] sm:text-4xl lg:text-[42px]">
            Teknologi di Balik Lentera
          </h2>
          <p className="mx-auto max-w-2xl text-base sm:text-lg leading-relaxed text-[#6d5940]">
            Perangkat keras menangkap kondisi lingkungan sekitar, lalu perangkat lunak mengolahnya menjadi panduan suara yang mudah diakses.
          </p>
        </header>

        <div className="grid items-stretch gap-7 lg:grid-cols-2">
          <TechSpecColumn title="Perangkat Keras" subtitle="Komponen utama pada rancangan kacamata pintar" items={hardware} />
          <TechSpecColumn title="Perangkat Lunak" subtitle="Teknologi pengolah gambar, teks, dan suara" items={software} />
        </div>

        <p className="mx-auto max-w-[760px] text-center text-sm leading-relaxed text-[#6d5940]">
          Catatan pengembangan: pengiriman lokasi ke kontak keluarga saat Mode Darurat memerlukan modul lokasi GPS dan koneksi internet.
        </p>
      </div>
    </section>
  );
}
