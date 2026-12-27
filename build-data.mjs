// Run with: node build-data.mjs
import fs from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.resolve('./data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

// Curated flag attributes (stripes, symbols, trivia) for popular & tricky nations.
// You can freely add or refine more countries here and re-run the script anytime!
const ENRICHMENT = {
    my: {
        stripes: 14,
        symbol: {
            en: 'Crescent moon and 14-point star',
            bm: 'Bulan sabit dan bintang 14 bucu',
            zh: '新月和14角星',
            es: 'Media luna y estrella de 14 puntas',
            fr: 'Croissant de lune et étoile à 14 branches',
            ar: 'هلال ونجمة بـ 14 رأساً'
        },
        trivia: {
            en: 'The 14 red and white stripes represent the 13 states and the federal territories.',
            bm: '14 jalur merah dan putih melambangkan 13 negeri serta Wilayah Persekutuan.',
            zh: '14条红白条纹代表马来西亚的13个州和联邦直辖区。',
            es: 'Las 14 franjas rojas y blancas representan los 13 estados y territorios federales.',
            fr: 'Les 14 rayures rouges et blanches représentent les 13 États et les territoires fédéraux.',
            ar: 'تمثل الأشرطة الـ14 الحمراء والبيضاء الولايات الـ13 والأقاليم الاتحادية.'
        }
    },
    tl: {
        stripes: 0,
        symbol: {
            en: 'White five-pointed star on overlapping triangles',
            bm: 'Bintang putih berbucu lima di atas segitiga bertindih',
            zh: '重叠三角形上的白色五角星',
            es: 'Estrella blanca de cinco puntas sobre triángulos',
            fr: 'Étoile blanche à cinq branches sur triangles superposés',
            ar: 'نجمة بيضاء خماسية على مثلثين متداخلين'
        },
        trivia: {
            en: 'Timor-Leste’s yellow triangle represents traces of colonialism, while the white star symbolizes peace.',
            bm: 'Segitiga kuning Timor-Leste melambangkan kesan penjajahan, manakala bintang putih melambangkan keamanan.',
            zh: '东帝汶国旗上的黄色三角形代表历史印记，白星象征和平。',
            es: 'El triángulo amarillo representa la historia colonial y la estrella blanca simboliza la paz.',
            fr: 'Le triangle jaune représente le passé colonial et l’étoile blanche symbolise la paix.',
            ar: 'يرمز المثلث الأصفر إلى الماضي الاستعماري، بينما ترمز النجمة البيضاء إلى السلام.'
        }
    },
    mm: {
        stripes: 3,
        symbol: {
            en: 'Large white five-pointed star',
            bm: 'Bintang putih besar berbucu lima',
            zh: '白色大五角星',
            es: 'Gran estrella blanca de cinco puntas',
            fr: 'Grande étoile blanche à cinq branches',
            ar: 'نجمة بيضاء كبيرة خماسية'
        },
        trivia: {
            en: 'Myanmar adopted this yellow, green, and red striped flag with a big white star in 2010.',
            bm: 'Myanmar mula menggunakan bendera tiga jalur kuning, hijau, dan merah ini pada tahun 2010.',
            zh: '缅甸于2010年启用这面黄、绿、红三色条纹加白星的国旗。',
            es: 'Myanmar adoptó esta bandera de franjas amarillas, verdes y rojas en 2010.',
            fr: 'Le Myanmar a adopté ce drapeau jaune, vert et rouge en 2010.',
            ar: 'اعتمدت ميانمار هذا العلم ذو الأشرطة الصفراء والخضراء والحمراء عام 2010.'
        }
    },
    zw: {
        stripes: 7,
        symbol: {
            en: 'Zimbabwe Bird and red star',
            bm: 'Burung Zimbabwe dan bintang merah',
            zh: '津巴布韦鸟和红星',
            es: 'Ave de Zimbabue y estrella roja',
            fr: 'Oiseau du Zimbabwe et étoile rouge',
            ar: 'طائر زيمبابوي ونجمة حمراء'
        },
        trivia: {
            en: 'The golden bird on Zimbabwe’s flag is modeled after ancient stone soapstone carvings found at Great Zimbabwe.',
            bm: 'Burung emas pada bendera Zimbabwe diilhamkan daripada ukiran batu purba di Great Zimbabwe.',
            zh: '津巴布韦国旗上的金色鸟源自大津巴布韦遗址的古老石雕。',
            es: 'El ave dorada se basa en antiguas esculturas de piedra halladas en Gran Zimbabue.',
            fr: 'L’oiseau doré s’inspire d’anciennes sculptures en pierre du Grand Zimbabwe.',
            ar: 'يستند الطائر الذهبي في علم زيمبابوي إلى منحوتات حجرية قديمة.'
        }
    },
    tv: {
        stripes: 0,
        symbol: {
            en: 'Nine golden stars and Union Jack',
            bm: 'Sembilan bintang emas dan Union Jack',
            zh: '九颗金星和米字旗',
            es: 'Nueve estrellas doradas y la Union Jack',
            fr: 'Neuf étoiles dorées et l’Union Jack',
            ar: 'تسع نجوم ذهبية وعلم الاتحاد'
        },
        trivia: {
            en: 'The nine stars on Tuvalu’s flag are arranged like a tiny map of its nine islands in the Pacific Ocean.',
            bm: 'Sembilan bintang pada bendera Tuvalu disusun mengikut kedudukan sebenar sembilan pulaunya di Lautan Pasifik.',
            zh: '图瓦卢国旗上的九颗星按其在太平洋上的九座岛屿位置排列。',
            es: 'Las nueve estrellas están colocadas como un mapa de sus nueve islas en el Pacífico.',
            fr: 'Les neuf étoiles forment une carte des neuf îles de Tuvalu dans le Pacifique.',
            ar: 'تترتب النجوم التسع على علم توفالو مثل خريطة لجزرها التسع في المحيط الهادئ.'
        }
    },
    au: {
        stripes: 0,
        symbol: {
            en: 'Commonwealth Star and Southern Cross',
            bm: 'Bintang Komanwel dan Salib Selatan',
            zh: '联邦星和南十字星',
            es: 'Estrella de la Mancomunidad y Cruz del Sur',
            fr: 'Étoile du Commonwealth et Croix du Sud',
            ar: 'نجمة الكومنولث والصليب الجنوبي'
        },
        trivia: {
            en: 'The large 7-pointed star represents Australia’s six states plus all of its territories.',
            bm: 'Bintang besar berbucu 7 melambangkan enam negeri Australia serta semua wilayahnya.',
            zh: '巨大的七角星代表澳大利亚的六个州以及所有领地。',
            es: 'La gran estrella de siete puntas representa los seis estados y territorios de Australia.',
            fr: 'La grande étoile à 7 branches représente les six États et les territoires australiens.',
            ar: 'تمثل النجمة الكبيرة ذات السبعة رؤوس ولايات أستراليا الست وأقاليمها.'
        }
    },
    jp: {
        stripes: 0,
        symbol: {
            en: 'Red sun disc',
            bm: 'Bulatan matahari merah',
            zh: '红日圆盘',
            es: 'Disco solar rojo',
            fr: 'Disque solaire rouge',
            ar: 'قرص الشمس الأحمر'
        },
        trivia: {
            en: 'Japan’s flag is called Nisshōki, which simply means "flag of the sun".',
            bm: 'Bendera Jepun dikenali sebagai Nisshōki yang bermaksud "bendera matahari".',
            zh: '日本国旗被称为“日章旗”，意思是太阳之旗。',
            es: 'La bandera de Japón se llama Nisshōki, que significa "bandera del sol".',
            fr: 'Le drapeau du Japon s’appelle Nisshōki, ce qui signifie « drapeau du soleil ».',
            ar: 'يُسمى علم اليابان نيشوكي، أي "علم الشمس".'
        }
    },
    us: {
        stripes: 13,
        symbol: {
            en: '50 white stars',
            bm: '50 bintang putih',
            zh: '50颗白星',
            es: '50 estrellas blancas',
            fr: '50 étoiles blanches',
            ar: '50 نجمة بيضاء'
        },
        trivia: {
            en: 'The 13 stripes stand for the original 13 colonies, and the 50 stars stand for the 50 states.',
            bm: '13 jalur melambangkan 13 koloni asal, manakala 50 bintang mewakili 50 negeri.',
            zh: '13条纹代表最初的13个殖民地，50颗星代表50个州。',
            es: 'Las 13 franjas representan las colonias originales y las 50 estrellas los estados.',
            fr: 'Les 13 rayures représentent les colonies d’origine et les 50 étoiles les États.',
            ar: 'تمثل الأشرطة الـ13 المستعمرات الأصلية، والنجوم الـ50 تمثل الولايات.'
        }
    }
};

const DEFAULT_SYMBOL = {
    en: 'National colors and emblem',
    bm: 'Warna dan lambang kebangsaan',
    zh: '国家色彩与标志',
    es: 'Colores y emblema nacional',
    fr: 'Couleurs et emblème national',
    ar: 'الألوان والشعار الوطني'
};

const REGION_MAP = {
    Asia: 'asia',
    Europe: 'europe',
    Africa: 'africa',
    Americas: 'americas',
    Oceania: 'oceania'
};

const REGION_LABELS = {
    asia: { en: 'Asia', bm: 'Asia', zh: '亚洲', es: 'Asia', fr: 'Asie', ar: 'آسيا' },
    europe: { en: 'Europe', bm: 'Eropah', zh: '欧洲', es: 'Europa', fr: 'Europe', ar: 'أوروبا' },
    africa: { en: 'Africa', bm: 'Afrika', zh: '非洲', es: 'África', fr: 'Afrique', ar: 'أفريقيا' },
    americas: { en: 'Americas', bm: 'Amerika', zh: '美洲', es: 'América', fr: 'Amériques', ar: 'الأمريكتان' },
    oceania: { en: 'Oceania', bm: 'Oceania', zh: '大洋洲', es: 'Oceanía', fr: 'Océanie', ar: 'أوقيانوسيا' }
};

// French needs a different article for each region ("d'Asie", "des Amériques")
const REGION_OF_FR = {
    asia: "d'Asie", europe: "d'Europe", africa: "d'Afrique", americas: 'des Amériques', oceania: "d'Océanie"
};

function pick(arr, n, exclude) {
    const pool = arr.filter(x => x !== exclude);
    const out = [];
    while (out.length < n && pool.length > 0) {
        const idx = Math.floor(Math.random() * pool.length);
        out.push(pool.splice(idx, 1)[0]);
    }
    return out;
}

async function run() {
    console.log('Fetching complete sovereign countries dataset...');
    const url = 'https://raw.githubusercontent.com/mledoze/countries/master/countries.json';
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = await res.json();

    if (!Array.isArray(raw)) {
        throw new Error(`Expected an array of countries, got ${typeof raw}`);
    }

    // Keep all 193 UN members + Vatican City (VA) + Palestine (PS) = 195 sovereign nations
    const sovereign = raw
        .filter(c => c.unMember || ['VA', 'PS'].includes(c.cca2))
        .sort((a, b) => a.name.common.localeCompare(b.name.common));

    const countries = sovereign.map(c => {
        const code = c.cca2.toLowerCase();
        const extra = ENRICHMENT[code] || {};
        const regionKey = REGION_MAP[c.region] || 'asia';
        const enName = c.name.common;
        const bmName = c.translations?.ind?.common || c.translations?.msa?.common || enName;
        const capEn = c.capital?.[0] || '—';

        return {
            code,
            isoNumeric: c.ccn3 || '',
            region: regionKey,
            lat: c.latlng?.[0] ?? 0,
            lng: c.latlng?.[1] ?? 0,
            stripes: extra.stripes ?? 0,
            name: {
                en: enName,
                bm: bmName,
                zh: c.translations?.zho?.common || enName,
                es: c.translations?.spa?.common || enName,
                fr: c.translations?.fra?.common || enName,
                ar: c.translations?.ara?.common || enName
            },
            capital: {
                en: capEn,
                bm: capEn,
                zh: capEn,
                es: capEn,
                fr: capEn,
                ar: capEn
            },
            symbol: extra.symbol || DEFAULT_SYMBOL,
            trivia: extra.trivia || {
                en: `${enName} is a nation in ${REGION_LABELS[regionKey].en} with its capital at ${capEn}.`,
                bm: `${bmName} ialah sebuah negara di ${REGION_LABELS[regionKey].bm} dengan ibu negara ${capEn}.`,
                zh: `${c.translations?.zho?.common || enName}位于${REGION_LABELS[regionKey].zh}，首都是${capEn}。`,
                es: `${c.translations?.spa?.common || enName} es un país de ${REGION_LABELS[regionKey].es} cuya capital es ${capEn}.`,
                fr: `${c.translations?.fra?.common || enName} est un pays situé en ${REGION_LABELS[regionKey].fr}, avec pour capitale ${capEn}.`,
                ar: `${c.translations?.ara?.common || enName} دولة تقع في ${REGION_LABELS[regionKey].ar} وعاصمتها ${capEn}.`
            }
        };
    });

    // Generate 1,000+ smart questions with showFlagUpfront conditioning
    const questions = [];
    const allRegions = ['asia', 'europe', 'africa', 'americas', 'oceania'];
    let qid = 1;

    for (const c of countries) {
        // 1. Identify Flag (showFlagUpfront: true)
        const wrongCountries = pick(countries, 3, c);
        const idOpts = [c, ...wrongCountries];
        questions.push({
            id: `q${qid++}`,
            type: 'identify',
            countryCode: c.code,
            showFlagUpfront: true,
            prompt: {
                en: 'Which country does this flag belong to?',
                bm: 'Bendera ini milik negara mana?',
                zh: '这面国旗属于哪个国家？',
                es: '¿A qué país pertenece esta bandera?',
                fr: 'À quel pays appartient ce drapeau ?',
                ar: 'لأي دولة ينتمي هذا العلم؟'
            },
            options: {
                en: idOpts.map(x => x.name.en),
                bm: idOpts.map(x => x.name.bm),
                zh: idOpts.map(x => x.name.zh),
                es: idOpts.map(x => x.name.es),
                fr: idOpts.map(x => x.name.fr),
                ar: idOpts.map(x => x.name.ar)
            },
            answerIndex: 0,
            explanation: c.trivia
        });

        // 2. Region Question (showFlagUpfront: true)
        const wrongRegions = pick(allRegions, 3, c.region);
        const regOpts = [c.region, ...wrongRegions];
        questions.push({
            id: `q${qid++}`,
            type: 'region',
            countryCode: c.code,
            showFlagUpfront: true,
            prompt: {
                en: 'Which region is this country located in?',
                bm: 'Negara ini terletak di wilayah mana?',
                zh: '这个国家位于哪个地区？',
                es: '¿En qué región se encuentra este país?',
                fr: 'Dans quelle région se trouve ce pays ?',
                ar: 'في أي قارة تقع هذه الدولة؟'
            },
            options: {
                en: regOpts.map(r => REGION_LABELS[r].en),
                bm: regOpts.map(r => REGION_LABELS[r].bm),
                zh: regOpts.map(r => REGION_LABELS[r].zh),
                es: regOpts.map(r => REGION_LABELS[r].es),
                fr: regOpts.map(r => REGION_LABELS[r].fr),
                ar: regOpts.map(r => REGION_LABELS[r].ar)
            },
            answerIndex: 0,
            explanation: c.trivia
        });

        // 3. Capital Question (showFlagUpfront: true)
        if (c.capital.en !== '—') {
            const capWrong = pick(countries.filter(x => x.capital.en !== '—'), 3, c);
            const capOpts = [c, ...capWrong];
            questions.push({
                id: `q${qid++}`,
                type: 'capital',
                countryCode: c.code,
                showFlagUpfront: true,
                prompt: {
                    en: 'What is the capital city of this country?',
                    bm: 'Apakah ibu negara bagi negara ini?',
                    zh: '这个国家的首都是哪里？',
                    es: '¿Cuál es la capital de este país?',
                    fr: 'Quelle est la capitale de ce pays ?',
                    ar: 'ما هي عاصمة هذه الدولة؟'
                },
                options: {
                    en: capOpts.map(x => x.capital.en),
                    bm: capOpts.map(x => x.capital.bm),
                    zh: capOpts.map(x => x.capital.zh),
                    es: capOpts.map(x => x.capital.es),
                    fr: capOpts.map(x => x.capital.fr),
                    ar: capOpts.map(x => x.capital.ar)
                },
                answerIndex: 0,
                explanation: c.trivia
            });
        }

        // 4. Reverse Guess by Region & Capital (showFlagUpfront: false — hides flag upfront!)
        questions.push({
            id: `q${qid++}`,
            type: 'identify_by_clue',
            countryCode: c.code,
            showFlagUpfront: false,
            prompt: {
                en: `Which country is in ${REGION_LABELS[c.region].en} with capital ${c.capital.en}?`,
                bm: `Negara manakah di ${REGION_LABELS[c.region].bm} yang beribu negara ${c.capital.bm}?`,
                zh: `哪个位于${REGION_LABELS[c.region].zh}的国家首都是${c.capital.zh}？`,
                es: `¿Qué país de ${REGION_LABELS[c.region].es} tiene como capital ${c.capital.es}?`,
                fr: `Quel pays ${REGION_OF_FR[c.region]} a pour capitale ${c.capital.fr} ?`,
                ar: `ما هي الدولة التي تقع في ${REGION_LABELS[c.region].ar} وعاصمتها ${c.capital.ar}؟`
            },
            options: {
                en: idOpts.map(x => x.name.en),
                bm: idOpts.map(x => x.name.bm),
                zh: idOpts.map(x => x.name.zh),
                es: idOpts.map(x => x.name.es),
                fr: idOpts.map(x => x.name.fr),
                ar: idOpts.map(x => x.name.ar)
            },
            answerIndex: 0,
            explanation: c.trivia
        });

        // 5. Stripe Count Question (showFlagUpfront: false — NEVER spoils the answer!)
        if (c.stripes > 0) {
            const choices = [c.stripes, c.stripes + 1, Math.max(1, c.stripes - 1), c.stripes + 2];
            questions.push({
                id: `q${qid++}`,
                type: 'stripes',
                countryCode: c.code,
                showFlagUpfront: false,
                prompt: {
                    en: `How many stripes does the flag of ${c.name.en} have?`,
                    bm: `Berapakah bilangan jalur pada bendera ${c.name.bm}?`,
                    zh: `${c.name.zh}的国旗有多少条纹？`,
                    es: `¿Cuántas franjas tiene la bandera de ${c.name.es}?`,
                    fr: `Combien de rayures a le drapeau de ${c.name.fr} ?`,
                    ar: `كم عدد الأشرطة في علم ${c.name.ar}؟`
                },
                options: {
                    en: choices.map(String),
                    bm: choices.map(String),
                    zh: choices.map(String),
                    es: choices.map(String),
                    fr: choices.map(String),
                    ar: choices.map(String)
                },
                answerIndex: 0,
                explanation: c.trivia
            });
        }

        // 6. Symbol Question (showFlagUpfront: false)
        if (ENRICHMENT[c.code]?.symbol) {
            const symOthers = pick(Object.values(ENRICHMENT).map(e => e.symbol), 3, ENRICHMENT[c.code].symbol);
            const symOpts = [ENRICHMENT[c.code].symbol, ...symOthers];
            questions.push({
                id: `q${qid++}`,
                type: 'symbol',
                countryCode: c.code,
                showFlagUpfront: false,
                prompt: {
                    en: `Which symbol appears on the flag of ${c.name.en}?`,
                    bm: `Apakah simbol yang terdapat pada bendera ${c.name.bm}?`,
                    zh: `${c.name.zh}的国旗上有什么图案？`,
                    es: `¿Qué símbolo aparece en la bandera de ${c.name.es}?`,
                    fr: `Quel symbole figure sur le drapeau de ${c.name.fr} ?`,
                    ar: `ما هو الرمز الموجود على علم ${c.name.ar}؟`
                },
                options: {
                    en: symOpts.map(s => s.en),
                    bm: symOpts.map(s => s.bm),
                    zh: symOpts.map(s => s.zh),
                    es: symOpts.map(s => s.es),
                    fr: symOpts.map(s => s.fr),
                    ar: symOpts.map(s => s.ar)
                },
                answerIndex: 0,
                explanation: c.trivia
            });
        }
    }

    fs.writeFileSync(path.join(DATA_DIR, 'countries.json'), JSON.stringify(countries, null, 2));
    fs.writeFileSync(path.join(DATA_DIR, 'questions.json'), JSON.stringify(questions, null, 2));
    console.log(`Done! Generated ${countries.length} countries and ${questions.length} questions.`);
}

run().catch(err => {
    console.error(err);
    process.exit(1);
});