export interface DiseaseReference {
  id: string;
  cropId: string;
  name: string;
  description: string;
  symptoms: string[];
  causes: string[];
  prevention: string[];
  references: { title: string; url: string }[];
}

/**
 * Verified agricultural reference information. These entries support retrieval-based
 * guidance only; the production backend is expected to supply its own,
 * general disease education and prevention content. Never present unverified
 * guidance as a verified diagnosis.
 */
export const DISEASE_INFO: DiseaseReference[] = [
  {
    id: 'tomato-early-blight',
    cropId: 'tomato',
    name: 'Early Blight',
    description:
      'A common fungal disease producing target-shaped leaf spots that defoliate plants from the bottom upward.',
    symptoms: [
      'Brown spots with concentric rings, like a target, on older leaves.',
      'Yellow halo around each spot; leaves yellow and drop from the bottom up.',
      'Dark, sunken lesions on stems near the soil line.',
    ],
    causes: [
      'Soil-borne fungal spores splashed onto lower leaves by rain or irrigation.',
      'Warm weather (20–30°C) with alternating wet and dry periods.',
      'Stressed or nutrient-deficient plants are more susceptible.',
    ],
    prevention: [
      'Use stake or mulch systems to keep foliage off the soil.',
      'Water at the base of plants rather than overhead.',
      'Rotate tomato beds and remove old plant debris after harvest.',
      'Choose resistant varieties where available.',
    ],
    references: [
      {
        title: 'PARC — Horticultural Crops Research',
        url: 'https://www.parc.gov.pk',
      },
    ],
  },
  {
    id: 'tomato-late-blight',
    cropId: 'tomato',
    name: 'Late Blight',
    description:
      'A fast-moving water mould disease that can destroy a tomato crop within days in cool, wet weather.',
    symptoms: [
      'Water-soaked, grey-green patches that turn dark brown on leaves.',
      'White fungal growth on the underside of leaves in humid conditions.',
      'Brown, greasy-looking streaks on stems; firm brown patches on fruit.',
    ],
    causes: [
      'Cool nights, warm days, and persistent moisture on leaf surfaces.',
      'Spores carried long distances by wind from infected fields.',
      'Volunteer tomato or potato plants carrying the pathogen between seasons.',
    ],
    prevention: [
      'Scout fields at least twice weekly during cool, damp spells.',
      'Ensure wide plant spacing for rapid leaf drying.',
      'Destroy volunteer plants and cull piles before the season.',
      'Report suspected outbreaks to the local agriculture office promptly.',
    ],
    references: [
      {
        title: 'PARC — Horticultural Crops Research',
        url: 'https://www.parc.gov.pk',
      },
    ],
  },
  {
    id: 'tomato-leaf-mold',
    cropId: 'tomato',
    name: 'Leaf Mold',
    description:
      'A fungal disease common in polyhouses and humid climates, causing yellow patches and olive-coloured mold on leaves.',
    symptoms: [
      'Pale yellow-green patches on the upper leaf surface.',
      'Olive-green to grey velvety mold on the matching underside.',
      'Leaves curl, wither, and drop as infection advances.',
    ],
    causes: [
      'High humidity (above 85%) with poor air circulation.',
      'Dense canopy in polyhouses or closely spaced field crops.',
      'Infected crop residue carrying over between plantings.',
    ],
    prevention: [
      'Ventilate polyhouses and reduce humidity, especially at night.',
      'Increase plant spacing to improve airflow through the canopy.',
      'Remove and destroy infected lower leaves early.',
      'Disinfect structures between growing cycles.',
    ],
    references: [
      {
        title: 'Punjab Agriculture Department — Vegetables',
        url: 'https://agripunjab.gov.pk',
      },
    ],
  },
  {
    id: 'potato-early-blight',
    cropId: 'potato',
    name: 'Early Blight',
    description:
      'A fungal disease causing target-patterned brown spots on potato foliage, reducing tuber size when severe.',
    symptoms: [
      'Dark brown spots with concentric rings on older leaves.',
      'Yellowing around spots; leaves die off from the bottom upward.',
      'Dark, sunken areas on tubers in advanced cases.',
    ],
    causes: [
      'Soil-borne spores splashed onto foliage.',
      'Warm days, cool nights, and dew or light rain.',
      'Water-stressed or nutrient-poor crops.',
    ],
    prevention: [
      'Maintain even soil moisture and balanced fertility.',
      'Rotate potatoes with non-solanaceous crops.',
      'Remove or plough in crop debris after harvest.',
    ],
    references: [
      {
        title: 'PARC — Potato Research Program',
        url: 'https://www.parc.gov.pk',
      },
    ],
  },
  {
    id: 'potato-late-blight',
    cropId: 'potato',
    name: 'Late Blight',
    description:
      'The most destructive potato disease worldwide; it spreads explosively in cool, wet weather and can ruin a crop in days.',
    symptoms: [
      'Water-soaked, dark patches with a pale yellow border on leaves.',
      'White fungal rings on the underside of leaves in humid weather.',
      'Brown, sunken patches on tubers with reddish-brown flesh below.',
    ],
    causes: [
      'Cool (below 20°C), humid conditions with frequent rain or dew.',
      'Wind-borne spores from neighbouring infected fields.',
      'Infected seed tubers or volunteer plants.',
    ],
    prevention: [
      'Plant certified, disease-free seed tubers.',
      'Scout low-lying, sheltered parts of the field weekly in cool, damp weather.',
      'Hill soil well to protect developing tubers from spore wash-down.',
      'Report suspected outbreaks immediately to the agriculture department.',
    ],
    references: [
      {
        title: 'PARC — Potato Research Program',
        url: 'https://www.parc.gov.pk',
      },
    ],
  },
  {
    id: 'potato-blackleg',
    cropId: 'potato',
    name: 'Blackleg',
    description:
      'A bacterial disease that rots the stem base of potato plants, causing yellowing and wilting before tuber formation.',
    symptoms: [
      'Blackened, slimy rot at the base of the stem.',
      'Stunted, yellow plants with upward-rolled leaves.',
      'Wilting even when soil moisture is adequate.',
    ],
    causes: [
      'Bacteria carried on infected seed tubers.',
      'Planting in cold, wet soil that slows emergence.',
      'Wounds from cutting seed or insect damage.',
    ],
    prevention: [
      'Use certified seed and avoid cutting seed in wet conditions.',
      'Plant into soil warm enough for rapid emergence.',
      'Remove and destroy wilted plants together with the surrounding soil.',
    ],
    references: [
      {
        title: 'PARC — Potato Research Program',
        url: 'https://www.parc.gov.pk',
      },
    ],
  },
  {
    id: 'wheat-leaf-rust',
    cropId: 'wheat',
    name: 'Leaf Rust',
    description:
      'A fungal disease that reduces grain fill and yield, most common during warm, humid spells.',
    symptoms: [
      'Small, circular orange-brown pustules scattered across the upper leaf surface.',
      'Powdery rust spores that rub off easily onto fingers or clothing.',
      'Yellowing and premature drying of heavily infected leaves late in the season.',
    ],
    causes: [
      'Fungal spores spread by wind from neighbouring fields.',
      'Extended warm, humid weather with dewy nights.',
      'Dense canopies created by excess nitrogen or late sowing.',
    ],
    prevention: [
      'Plant certified seed of rust-tolerant varieties where available.',
      'Monitor fields weekly during warm, humid periods.',
      'Maintain balanced fertilisation rather than heavy nitrogen use.',
      'Manage volunteer wheat plants between seasons.',
    ],
    references: [
      {
        title: 'PARC — Wheat Disease Research',
        url: 'https://www.parc.gov.pk',
      },
      {
        title: 'Punjab Agriculture Department — Wheat',
        url: 'https://agripunjab.gov.pk',
      },
    ],
  },
  {
    id: 'wheat-yellow-rust',
    cropId: 'wheat',
    name: 'Yellow Rust (Stripe Rust)',
    description:
      'A cool-season fungal disease that forms yellow stripes and can spread very quickly.',
    symptoms: [
      'Yellow pustules arranged in long stripes between leaf veins.',
      'Stripe patterns visible on flag leaves during colder months.',
      'Reduced grain size and shrivelled grain in severe outbreaks.',
    ],
    causes: [
      'Cool, wet conditions with persistent dew or drizzle.',
      'Airborne spores arriving from neighbouring districts.',
      'Susceptible varieties grown across large contiguous areas.',
    ],
    prevention: [
      'Choose varieties rated for yellow-rust resistance.',
      'Scout fields weekly from January onward and act on early spread.',
      'Sow at recommended times so crops avoid peak disease pressure.',
    ],
    references: [
      {
        title: 'PARC — Wheat Disease Research',
        url: 'https://www.parc.gov.pk',
      },
    ],
  },
  {
    id: 'cotton-leaf-curl',
    cropId: 'cotton',
    name: 'Cotton Leaf Curl Virus (CLCuV)',
    description:
      'A viral disease transmitted by whitefly that stunts plants and sharply reduces fibre yield.',
    symptoms: [
      'Upward curling and thickening of young leaves with prominent veins.',
      'Small leafy outgrowths (enations) on the underside of leaves.',
      'Stunted plant growth with fewer, smaller bolls.',
    ],
    causes: [
      'Transmission by whitefly (Bemisia tabaci) feeding.',
      'Warm, dry spells that allow whitefly populations to build quickly.',
      'Carry-over of virus in alternate host weeds between seasons.',
    ],
    prevention: [
      'Plant certified, virus-tolerant cotton varieties.',
      'Remove and destroy infected plants as soon as they appear.',
      'Control whitefly populations with approved integrated pest management.',
      'Clear alternate host weeds from field edges before sowing.',
    ],
    references: [
      {
        title: 'Sindh Agriculture Department — Cotton',
        url: 'https://sindhagri.gov.pk',
      },
      {
        title: 'PARC — Plant Protection Research',
        url: 'https://www.parc.gov.pk',
      },
    ],
  },
  {
    id: 'cotton-bacterial-blight',
    cropId: 'cotton',
    name: 'Bacterial Blight',
    description:
      'A seed-borne bacterial disease causing angular leaf spots that worsen after rain or overhead irrigation.',
    symptoms: [
      'Angular, water-soaked spots that turn brown and black on leaves.',
      'Veins turning black along leaf edges.',
      'Dark lesions on bolls and stems in advanced stages.',
    ],
    causes: [
      'Infected seed lots carrying the bacterium.',
      'Spread by rain splash, wind-driven rain, and wet machinery.',
      'Warm, humid conditions after heavy irrigation.',
    ],
    prevention: [
      'Use certified, disease-free seed treated through approved methods.',
      'Avoid overhead irrigation that wets the canopy.',
      'Plough in crop residues after harvest to reduce carry-over.',
    ],
    references: [
      {
        title: 'Punjab Agriculture Department — Cotton',
        url: 'https://agripunjab.gov.pk',
      },
    ],
  },
  {
    id: 'rice-bacterial-leaf-blight',
    cropId: 'rice',
    name: 'Bacterial Leaf Blight',
    description:
      'A serious bacterial disease that causes leaf drying from the tips, cutting yield in wet seasons.',
    symptoms: [
      'Long, wavy yellow-to-white lesions starting at leaf tips and margins.',
      'Leaves drying and greying from the tip downward.',
      'Milky bacterial droplets oozing from cut leaf edges in humid weather.',
    ],
    causes: [
      'Bacteria entering through wounds and water pores.',
      'Rainstorms, flooding and strong winds spreading infection.',
      'Excess nitrogen producing lush, susceptible leaf tissue.',
    ],
    prevention: [
      'Use disease-free certified seed.',
      'Maintain balanced fertilisation without heavy late nitrogen.',
      'Ensure good field drainage and avoid continuous overhead flow between plots.',
    ],
    references: [
      {
        title: 'PARC — Rice Research Program',
        url: 'https://www.parc.gov.pk',
      },
    ],
  },
  {
    id: 'rice-blast',
    cropId: 'rice',
    name: 'Rice Blast',
    description:
      'A fungal disease that can strike leaves and grain heads, capable of causing complete crop loss in patches.',
    symptoms: [
      'Diamond-shaped lesions with grey centres and brown edges on leaves.',
      'Neck nodes turning black just below the grain head.',
      'Chalky, partially filled grains in affected patches.',
    ],
    causes: [
      'Prolonged leaf wetness from dew, mist or drizzle.',
      'Dense planting with stagnant, humid air inside the canopy.',
      'Excess nitrogen and extended cloudy weather.',
    ],
    prevention: [
      'Sow at recommended spacing to improve airflow.',
      'Avoid excessive late-season nitrogen.',
      'Maintain steady field moisture rather than deep flooding followed by drying.',
    ],
    references: [
      {
        title: 'PARC — Rice Research Program',
        url: 'https://www.parc.gov.pk',
      },
    ],
  },
  {
    id: 'maize-late-wilt',
    cropId: 'maize',
    name: 'Late Wilt',
    description:
      'A soil-borne fungal disease that causes wilting late in the season and discoloured stem tissue.',
    symptoms: [
      'Sudden wilting of plants near maturity, sometimes in circular patches.',
      'Dry, discoloured internal stem tissue visible when split.',
      'Empty or poorly filled cobs on affected plants.',
    ],
    causes: [
      'Soil-borne fungi surviving in infected field residue.',
      'Water stress combined with high temperatures during grain fill.',
      'Continuous maize cropping in the same field.',
    ],
    prevention: [
      'Rotate with non-cereal crops to break the disease cycle.',
      'Choose tolerant hybrids where available.',
      'Manage irrigation to avoid prolonged midday water stress.',
    ],
    references: [
      {
        title: 'Punjab Agriculture Department — Maize',
        url: 'https://agripunjab.gov.pk',
      },
    ],
  },
  {
    id: 'maize-turcicum-leaf-blight',
    cropId: 'maize',
    name: 'Turcicum Leaf Blight',
    description:
      'A fungal leaf disease producing long, cigar-shaped lesions that reduce the leaf area available for grain fill.',
    symptoms: [
      'Long, tan-to-grey cigar-shaped lesions between leaf veins.',
      'Lesions merging in humid weather and killing large leaf areas.',
      'Premature leaf drying that weakens cob development.',
    ],
    causes: [
      'Humid weather with extended leaf wetness.',
      'Spores surviving in previous season maize residue.',
      'Susceptible hybrids grown in low-lying, still-air fields.',
    ],
    prevention: [
      'Plough in or remove old maize residue before planting.',
      'Select tolerant hybrids for humid districts.',
      'Improve field airflow through recommended plant spacing.',
    ],
    references: [
      {
        title: 'PARC — Maize Research',
        url: 'https://www.parc.gov.pk',
      },
    ],
  },

];

export const getDiseaseForCrop = (
  cropId: string,
  diseaseName: string
): DiseaseReference | null =>
  DISEASE_INFO.find((d) => d.cropId === cropId && d.name === diseaseName) ?? null;

export const getDiseasesForCrop = (cropId: string): DiseaseReference[] =>
  DISEASE_INFO.filter((d) => d.cropId === cropId);
