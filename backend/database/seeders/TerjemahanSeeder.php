<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

/**
 * Terjemahan Inggris untuk konten yang sudah ada di database.
 *
 * Menyalin isi Indonesia ke kolom `translations` (JSON) pada news_posts,
 * site_contents, dan settings. Aman dijalankan ulang: hanya menimpa kunci yang
 * kita punya terjemahannya, kunci lain (mis. hasil suntingan admin) tidak
 * disentuh.
 *
 *   php artisan db:seed --class=TerjemahanSeeder
 */
class TerjemahanSeeder extends Seeder
{
    public function run(): void
    {
        $this->label();
        $this->halaman();
        $this->berita();
    }

    /** 1. Label tampilan beranda (settings). */
    protected function label(): void
    {
        $labels = [
            'ticker_label' => 'Latest Post',
            'missed_title' => 'You missed',
            'slider_title' => 'Featured News',
            'tab_latest' => 'Latest',
            'tab_popular' => 'Popular',
            'tab_trending' => 'Trending',
            'read_more_label' => 'Read More',
            'footer_title' => 'Pusat P2M Polibatam',
            'footer_text' => 'Proudly powered by WordPress | Theme: Newsup by Themeansar.',
        ];

        DB::table('settings')->updateOrInsert(
            ['key' => 'translations'],
            [
                'value' => json_encode($labels, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
                'updated_at' => now(),
                'created_at' => now(),
            ]
        );
    }

    /** 2. Halaman statis (site_contents, kunci "halaman:<slug>"). */
    protected function halaman(): void
    {
        $halaman = [
            'halaman:profil' => [
                'heading' => 'PROFILE',
                'intro' => [
                    'The Center for Research and Community Service (P3M) of Politeknik Negeri Batam is a unit that manages, facilitates, and develops research and community service activities as the implementation of the Higher Education Threefold Mission.',
                    'Through collaboration with lecturers, research centres, excellent centres, business and industry, government, and society, P3M is committed to producing innovative, high-quality research that provides real benefits for national development.',
                ],
            ],
            'halaman:informasi' => [
                'heading' => 'INFORMATION',
                'intro' => [
                    'News, announcements, and information about research, community service, and innovation activities at Politeknik Negeri Batam.',
                ],
            ],
            'halaman:renstra-penelitian' => [
                'heading' => 'RESEARCH STRATEGIC PLAN',
                'intro' => [
                    'The Research Strategic Plan (Renstra) outlines the direction, priorities, and targets of research at Politeknik Negeri Batam for the coming years.',
                ],
            ],
            'halaman:rip-pengabdian' => [
                'heading' => 'COMMUNITY SERVICE MASTER PLAN',
                'intro' => [
                    'The Community Service Master Plan (RIP) guides the planning and implementation of community service activities at Politeknik Negeri Batam.',
                ],
            ],
            'halaman:tupoksi' => [
                'heading' => 'Duties & Functions',
                'intro' => [
                    'Duties, responsibilities, and authorities of the Center for Research and Community Service (P3M) of Politeknik Negeri Batam.',
                ],
            ],
            'halaman:kontak' => [
                'heading' => 'P3M CONTACT',
                'contact' => [
                    'heading' => 'P3M CONTACT',
                    'section_title' => 'Contact',
                    'address' => ['label' => 'Address'],
                ],
            ],
            'halaman:statistik' => [
                'heading' => 'Statistics',
            ],
            'halaman:hki' => [
                'heading' => 'INTELLECTUAL PROPERTY',
                'intro' => [
                    'Intellectual Property (IPR/HKI) is part of Politeknik Negeri Batam’s commitment to encouraging protected intellectual works that benefit society and industry.',
                ],
            ],
            'halaman:berdampak' => [
                'heading' => 'POLIBATAM IMPACT UNIVERSITY',
                'intro' => [
                    'Politeknik Negeri Batam continuously strengthens its contribution to society through research, innovation, and community service that deliver measurable impact.',
                ],
            ],
            'halaman:penelitian' => [
                'heading' => 'RESEARCH',
                'intro' => [
                    'Research activities and funding schemes at the Center for Research and Community Service of Politeknik Negeri Batam.',
                ],
            ],
            'halaman:pengabdian' => [
                'heading' => 'COMMUNITY SERVICE',
                'intro' => [
                    'Community service activities and funding schemes at the Center for Research and Community Service of Politeknik Negeri Batam.',
                ],
            ],
        ];

        foreach ($halaman as $key => $en) {
            $row = DB::table('site_contents')->where('key', $key)->first(['translations']);

            if ($row === null) {
                continue;
            }

            $semua = json_decode((string) $row->translations, true) ?: [];
            $semua[$key] = $en;

            DB::table('site_contents')->where('key', $key)->update([
                'translations' => json_encode($semua, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
                'updated_at' => now(),
            ]);
        }
    }

    /** 3. Berita (news_posts). */
    protected function berita(): void
    {
        $berita = [
            'polibatam-perkuat-kesiapan-dosen-raih-hibah-penelitian-bima-dan-hiliriset-2027' => [
                'title' => 'Polibatam Strengthens Lecturer Readiness for BIMA and Hiliriset 2027 Research Grants through Proposal Writing Workshop',
                'excerpt' => 'Politeknik Negeri Batam (Polibatam) continues to encourage research and innovation quality through a Technical Guidance (Bimtek) on Preparing BIMA/Hiliriset 2027 Research Proposals on Tuesday, 1 December 2026.',
                'body' => '<p>Politeknik Negeri Batam (Polibatam) continues to encourage research and innovation quality through a Technical Guidance (Bimtek) on Preparing BIMA/Hiliriset 2027 Research Proposals on Tuesday, 1 December 2026. This activity is a strategic step to strengthen lecturers’ readiness in writing competitive research proposals.</p><p>The workshop was attended by lecturers and researchers from various departments at Polibatam. It covered grant policies, proposal writing procedures, and a Q&amp;A session on common issues faced during submission.</p><h3>Objectives</h3><ul><li>Improve lecturers’ understanding of the BIMA and Hiliriset 2027 grant schemes.</li><li>Strengthen the quality and competitiveness of research proposals.</li><li>Increase the number of proposals that pass funding selection.</li></ul><p>Similar activities will be held regularly by the Center for Research and Community Service (P3M) Polibatam as part of continuous support for lecturers.</p>',
            ],
            'pengumuman-hasil-seleksi-penelitian-dan-pengabdian-2026' => [
                'title' => 'Announcement of 2026 Research and Community Service Selection Results at Politeknik Negeri Batam',
                'excerpt' => 'The Center for Research and Community Service (P3M) of Politeknik Negeri Batam announces the list of funding recipients for Research and Community Service in the 2026 fiscal year.',
                'body' => '<p>The Center for Research and Community Service (P3M) of Politeknik Negeri Batam announces the list of funding recipients for Research and Community Service in the 2026 fiscal year at Politeknik Negeri Batam.</p><h3>Research 2026</h3><p>The list of 2026 research funding recipients can be found in the official announcement appendix issued by P3M.</p><h3>Community Service 2026</h3><p>The list of 2026 community service funding recipients is also listed in the official announcement appendix.</p><p>Selected recipients are expected to complete the contract documents according to the specified schedule.</p>',
            ],
            'panduan-penelitian-dan-pengabdian-2026' => [
                'title' => 'Research and Community Service Guidelines 2026',
                'excerpt' => 'For the 2026 research and community service proposal submission, the Center for Research and Community Service of Politeknik Negeri Batam launched a proposal guideline book and a system user guide.',
                'body' => '<p>For the 2026 research and community service proposal submission, the Center for Research and Community Service of Politeknik Negeri Batam launched a proposal guideline book and a user guide for the research information system.</p><p>This guideline is the reference for lecturers in preparing proposals, including output requirements, document formats, and submission schedules.</p><h3>Contents</h3><ul><li>General submission requirements.</li><li>Schemes and funding amounts.</li><li>Proposal and report formats.</li><li>How to use the information system.</li></ul><p>The guideline can be downloaded through the link provided on the Research and Community Service pages.</p>',
            ],
            'p3m-polibatam-gelar-expert-talk-series-1-strategi-publikasi-artikel-pada-jurnal-q1' => [
                'title' => 'P3M Polibatam Holds Expert Talk Series #1: Strategies for Publishing Articles in Q1 Journals (PASTI Q1)',
                'excerpt' => 'Batam, 16 April 2026 — Politeknik Negeri Batam through Expert Talk Series #1 successfully held a webinar titled "Strategies for Publishing Articles in Q1 Journals (PASTI Q1)".',
                'body' => '<p>Politeknik Negeri Batam, through P3M, held Expert Talk Series #1 with the theme <strong>"Strategies for Publishing Articles in Q1 Journals (PASTI Q1)"</strong>.</p><p>The event was attended by lecturers and researchers from various departments, featuring speakers experienced in reputable international publishing.</p><h3>Topics covered</h3><ul><li>Choosing a topic with high novelty value.</li><li>Mapping target journals to the research scope.</li><li>Preparing manuscripts to pass desk review.</li><li>Responding to reviewer comments systematically.</li></ul><p>Similar activities will continue periodically to strengthen the culture of research and publication at Polibatam.</p>',
            ],
            'pengumuman-penerima-pendanaan-program-bima-inovasi-seni-nusantara-hilirisasi-riset-prioritas-dan-semesta-2026' => [
                'title' => 'Announcement of Funding Recipients for BIMA, Nusantara Arts Innovation, Priority Research Downstreaming, and SEMESTA Programs for 2026',
                'excerpt' => 'Based on the Ministry of Higher Education, Science, and Technology letter, P3M announces the funding recipients for the BIMA, Nusantara Arts Innovation, Priority Research Downstreaming, and SEMESTA programs for 2026.',
                'body' => '<p>Based on the letter from the Ministry of Higher Education, Science, and Technology, P3M announces the funding recipients for the BIMA, Nusantara Arts Innovation, Priority Research Downstreaming, and SEMESTA programs for the 2026 fiscal year.</p><p>Recipients are requested to follow the reporting and accountability procedures according to the applicable guidelines.</p>',
            ],
            'pembentukan-dan-pengangkatan-ketua-pusat-kajian-dan-center-of-excellence-polibatam-2026' => [
                'title' => 'Establishment and Appointment of Heads of Research Centres (PK) and Centres of Excellence (CoE) Politeknik Negeri Batam 2026',
                'excerpt' => 'Politeknik Negeri Batam establishes and appoints the Heads of Research Centres (PK) and Centres of Excellence (CoE) at Politeknik Negeri Batam for 2026.',
                'body' => '<p>Politeknik Negeri Batam establishes and appoints the Heads of Research Centres (PK) and Centres of Excellence (CoE) at Politeknik Negeri Batam for 2026.</p><p>The appointment aims to strengthen research governance and accelerate innovation downstreaming at Polibatam.</p>',
            ],
            'buku-panduan-penelitian-dan-pengabdian-kepada-masyarakat-2025-bima' => [
                'title' => 'Guideline Book for Research and Community Service 2025 (BIMA)',
                'excerpt' => 'The Center for Research and Community Service of Politeknik Negeri Batam published a guideline book for 2025 research and community service under the BIMA scheme.',
                'body' => '<p>The Center for Research and Community Service of Politeknik Negeri Batam published a guideline book for 2025 research and community service under the BIMA scheme.</p><p>The book contains submission requirements, funding schemes, output targets, and reporting procedures.</p>',
            ],
            'workshop-pembekalan-penyusunan-roadmap-coe-polibatam' => [
                'title' => 'Workshop on Preparing the CoE Roadmap at Polibatam',
                'excerpt' => 'Politeknik Negeri Batam held a workshop to prepare the roadmap of its Centres of Excellence (CoE).',
                'body' => '<p>Politeknik Negeri Batam held a workshop to prepare the roadmap of its Centres of Excellence (CoE).</p><p>The workshop was attended by centre heads, lecturers, and industry partners to align research priorities and implementation targets.</p>',
            ],
            'pengumuman-hasil-seleksi-pengabdian-kepada-masyarakat-batch-2-polibatam-ta-2024' => [
                'title' => 'Announcement of Community Service Selection Results Batch 2 Polibatam 2024',
                'excerpt' => 'P3M Politeknik Negeri Batam announces the selection results for community service batch 2 for the 2024 fiscal year.',
                'body' => '<p>P3M Politeknik Negeri Batam announces the selection results for community service batch 2 for the 2024 fiscal year.</p><p>Selected proposers are requested to prepare contract documents according to the schedule.</p>',
            ],
            'panduan-pengabdian-kepada-masyarakat-tahun-2024-batch-2' => [
                'title' => 'Community Service Guidelines 2024 Batch 2',
                'excerpt' => 'Guidelines for the implementation of community service batch 2 at Politeknik Negeri Batam for 2024.',
                'body' => '<p>Guidelines for the implementation of community service batch 2 at Politeknik Negeri Batam for 2024.</p><p>The guidelines cover the scheme, budget, timeline, and required outputs.</p>',
            ],
            'pembentukan-dan-pengangkatan-ketua-pusat-kajian-dan-center-of-excellence-polibatam-2024' => [
                'title' => 'Establishment and Appointment of Heads of Research Centres (PK) and Centres of Excellence (CoE) Polibatam 2024',
                'excerpt' => 'Politeknik Negeri Batam establishes and appoints the Heads of Research Centres and Centres of Excellence for 2024.',
                'body' => '<p>Politeknik Negeri Batam establishes and appoints the Heads of Research Centres and Centres of Excellence for 2024.</p><p>The appointment supports strengthening the research ecosystem at Polibatam.</p>',
            ],
        ];

        foreach ($berita as $slug => $en) {
            $row = DB::table('news_posts')->where('slug', $slug)->first(['id']);

            if ($row === null) {
                // slug bisa memiliki akhiran -2 dst.; pakai awalan
                $row = DB::table('news_posts')->where('slug', 'like', $slug . '%')->first(['id']);
            }

            if ($row === null) {
                continue;
            }

            $lama = json_decode((string) DB::table('news_posts')->where('id', $row->id)->value('translations'), true) ?: [];

            DB::table('news_posts')->where('id', $row->id)->update([
                'translations' => json_encode(array_merge($lama, $en), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
                'updated_at' => now(),
            ]);
        }
    }
}
