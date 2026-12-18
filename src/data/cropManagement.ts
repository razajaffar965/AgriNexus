/**
 * Crop management guidance by growth stage.
 *
 * Recommendations are evidence-based general practice drawn from public
 * agricultural extension guidance (PARC, provincial agriculture
 * departments). They are deliberately conservative: no yield promises,
 * no fertilizer dosages (which must follow a soil test and product label),
 * and no pesticide advice.
 */

export interface ManagementTopic {
  stage: string;
  stageLabel: string;
  recommendations: string[];
}

export const GROWTH_STAGES = [
  'seedling',
  'vegetative',
  'flowering',
  'fruiting',
  'maturity',
] as const;

export const CROP_MANAGEMENT: Record<string, ManagementTopic[]> = {
  wheat: [
    {
      stage: 'seedling',
      stageLabel: 'Seedling (establishment)',
      recommendations: [
        'Sow certified seed at the recommended rate and depth into moist, well-prepared soil.',
        'Ensure the seedbed is fine and level so seedlings emerge evenly.',
        'Avoid waterlogging — young wheat roots fail in saturated soil.',
        'Top-dress nitrogen only as advised for your district; excessive early nitrogen encourages rust later.',
      ],
    },
    {
      stage: 'vegetative',
      stageLabel: 'Vegetative growth (tillering)',
      recommendations: [
        'Apply the main nitrogen top-dressing at tillering, following the rate recommended by your local agriculture office.',
        'Irrigate at critical stages — typically 21 days after sowing and again at late tillering.',
        'Scout weekly for rust pustules and aphids, especially on the lower leaves first.',
        'Control weeds early; competition during tillering costs more grain than later competition.',
      ],
    },
    {
      stage: 'flowering',
      stageLabel: 'Flowering (heading)',
      recommendations: [
        'Do not skip irrigation during heading — moisture stress now hits grain number hardest.',
        'Check the flag leaf: it fills most of the grain, so protect it from disease.',
        'Avoid walking through or spraying fields during flowering to protect pollination.',
      ],
    },
    {
      stage: 'fruiting',
      stageLabel: 'Grain development (milk to dough)',
      recommendations: [
        'Maintain steady moisture; erratic watering at this stage shrivels grain.',
        'Monitor for yellow rust stripes and take action early if they appear on the flag leaf.',
        'Withhold further nitrogen — late applications delay maturity and can reduce grain quality.',
      ],
    },
    {
      stage: 'maturity',
      stageLabel: 'Maturity & harvest',
      recommendations: [
        'Harvest when grain moisture drops and stems turn fully golden — delaying risks shattering and pre-harvest sprouting.',
        'Dry and clean harvested grain properly before storage to prevent mould and insect damage.',
        'Store in a cool, dry place; treat stored grain only with approved protectants per label.',
      ],
    },
  ],
  cotton: [
    {
      stage: 'seedling',
      stageLabel: 'Seedling (establishment)',
      recommendations: [
        'Sow treated certified seed into warm soil; cold, wet soil causes seedling rot.',
        'Do not sow too deep — cotton seedlings struggle to emerge from depth.',
        'Watch for early sucking pests on young leaves and act on thresholds, not habit.',
      ],
    },
    {
      stage: 'vegetative',
      stageLabel: 'Vegetative growth',
      recommendations: [
        'Manage whitefly from the start — leaf curl virus spreads early in the season.',
        'Avoid excessive nitrogen and heavy irrigation, which cause rank vegetative growth and delayed boll set.',
        'Remove weeds on field bunds; they host whitefly and virus between seasons.',
      ],
    },
    {
      stage: 'flowering',
      stageLabel: 'Flowering & square formation',
      recommendations: [
        'Irrigate consistently — water stress during flowering causes square and flower drop.',
        'Scout twice weekly for bollworms and whitefly; count pests on fixed plants to decide on action.',
        'Prefer integrated pest management: biological controls and need-based spraying protect beneficial insects.',
      ],
    },
    {
      stage: 'fruiting',
      stageLabel: 'Boll development',
      recommendations: [
        'Keep moisture even during boll filling to prevent shedding.',
        'Remove and destroy affected bolls and leaves during scouting to slow disease spread.',
        'Avoid unnecessary pesticide sprays that flare whitefly and mite populations.',
      ],
    },
    {
      stage: 'maturity',
      stageLabel: 'Maturity & picking',
      recommendations: [
        'Pick when bolls are fully open and dry; avoid picking wet cotton to prevent staining.',
        'Keep grades clean — remove leaf trash and stained lock during picking.',
        'After the final picking, uproot and destroy stalks promptly to break the pest cycle.',
      ],
    },
  ],
  rice: [
    {
      stage: 'seedling',
      stageLabel: 'Seedling (nursery to transplant)',
      recommendations: [
        'Raise a healthy nursery with certified seed of an approved variety.',
        'Transplant at the recommended age; very old seedlings reduce tillering.',
        'Keep the nursery free of blast and thrips before moving seedlings to the field.',
      ],
    },
    {
      stage: 'vegetative',
      stageLabel: 'Vegetative growth (tillering)',
      recommendations: [
        'Maintain a shallow, steady water layer rather than deep flooding followed by drying.',
        'Apply nitrogen in splits as recommended — a single heavy dose invites blast and blight.',
        'Weed at 15–20 days after transplanting; earlier weeding protects yield most.',
      ],
    },
    {
      stage: 'flowering',
      stageLabel: 'Panicle initiation to flowering',
      recommendations: [
        'Never let the field dry completely during panicle initiation — this stage is highly water-sensitive.',
        'Watch for stem borer dead-hearts and remove affected tillers while scouting.',
        'Protect the flag leaf from blast; it contributes most of the grain fill.',
      ],
    },
    {
      stage: 'fruiting',
      stageLabel: 'Grain development',
      recommendations: [
        'Keep water management steady; drain only a week or two before harvest.',
        'Check neck nodes for blast symptoms, especially in cloudy, humid spells.',
        'Avoid late nitrogen, which delays maturity and worsens disease pressure.',
      ],
    },
    {
      stage: 'maturity',
      stageLabel: 'Maturity & harvest',
      recommendations: [
        'Harvest at 20–25% grain moisture for best milling recovery.',
        'Dry paddy on clean tarpaulins, not directly on soil, to avoid contamination.',
        'Store in a dry, ventilated place to prevent yellowing and mould.',
      ],
    },
  ],
  maize: [
    {
      stage: 'seedling',
      stageLabel: 'Seedling (establishment)',
      recommendations: [
        'Sow treated seed at the correct spacing into warm, moist soil.',
        'Ensure even plant-to-plant spacing; maize yields are very sensitive to uneven stands.',
        'Protect seedlings from shot-hole damage by early pests during the first fortnight.',
      ],
    },
    {
      stage: 'vegetative',
      stageLabel: 'Vegetative growth',
      recommendations: [
        'Apply nitrogen in splits — maize needs its largest share around the knee-high stage.',
        'Keep the crop weed-free until the canopy closes; early weeds cost the most.',
        'Watch for fall armyworm and other pests on the whorl leaves; treat on threshold, not schedule.',
      ],
    },
    {
      stage: 'flowering',
      stageLabel: 'Tasseling & silking',
      recommendations: [
        'Never stress the crop for water at tasseling to silking — this is the most moisture-critical fortnight.',
        'Ensure good stand and nutrition so silks emerge in time to catch pollen.',
        'Scout for rust and leaf blight lesions on the leaves feeding the ear.',
      ],
    },
    {
      stage: 'fruiting',
      stageLabel: 'Grain development',
      recommendations: [
        'Maintain even moisture for grain filling; stress now directly cuts cob weight.',
        'Check for stem borer damage and manage before larvae tunnel into the stalk.',
        'Support plants in windy areas to prevent lodging during grain fill.',
      ],
    },
    {
      stage: 'maturity',
      stageLabel: 'Maturity & harvest',
      recommendations: [
        'Harvest when husks dry and the black layer forms at the kernel base.',
        'Dry shelled maize to safe moisture before storage to prevent aflatoxin risk.',
        'Store off the ground in a cool, dry, well-ventilated space.',
      ],
    },
  ],
  tomato: [
    {
      stage: 'seedling',
      stageLabel: 'Seedling (nursery)',
      recommendations: [
        'Raise seedlings in disease-free nursery soil or trays; discard weak and spotted plants at transplanting.',
        'Harden seedlings with full sun for a few days before transplanting.',
        'Treat or solarise nursery beds if the previous crop had soil-borne disease.',
      ],
    },
    {
      stage: 'vegetative',
      stageLabel: 'Vegetative growth',
      recommendations: [
        'Stake or mulch plants early to keep foliage off the soil and reduce blight splash.',
        'Water at the base — overhead watering spreads fungal spores between plants.',
        'Scout lower leaves weekly for target spots and remove affected leaves early.',
      ],
    },
    {
      stage: 'flowering',
      stageLabel: 'Flowering',
      recommendations: [
        'Keep moisture even; blossom-end rot follows irregular watering, not just low calcium.',
        'Avoid disturbing plants mid-morning when pollen shed is at its peak.',
        'Watch whitefly and thrips on flowers; they damage fruit set and spread virus.',
      ],
    },
    {
      stage: 'fruiting',
      stageLabel: 'Fruit development',
      recommendations: [
        'Harvest promptly at the right stage for your market; over-ripe fruit attracts pests.',
        'Remove fallen and rotted fruit from the field to break disease cycles.',
        'Maintain balanced nutrition — excess nitrogen late in the crop delays ripening.',
      ],
    },
    {
      stage: 'maturity',
      stageLabel: 'Maturity & end of season',
      recommendations: [
        'Grade fruit carefully; bruised fruit spoils faster in the mandi chain.',
        'Uproot and compost or destroy healthy residues; burn or bury diseased plants.',
        'Plan rotation — never follow tomato with potato or other solanaceous crops in the same soil.',
      ],
    },
  ],
  potato: [
    {
      stage: 'seedling',
      stageLabel: 'Emergence',
      recommendations: [
        'Plant certified, well-sprouted seed tubers into soil warm enough for quick emergence.',
        'Do not plant into cold, wet soil — it encourages seed rot and blackleg.',
        'Earth up (hill) rows once plants establish, covering tubers fully to stop greening.',
      ],
    },
    {
      stage: 'vegetative',
      stageLabel: 'Vegetative growth',
      recommendations: [
        'Keep the crop evenly moist; potatoes have shallow roots and drought shows quickly.',
        'Complete earthing up before the canopy closes to avoid tuber damage later.',
        'Scout for aphids on the underside of leaves; they spread virus and reduce tuber size.',
      ],
    },
    {
      stage: 'flowering',
      stageLabel: 'Tuber initiation & bulking',
      recommendations: [
        'This is the highest water-demand period — never let the crop stress.',
        'Maintain balanced nutrition; follow a soil test rather than blanket fertilising.',
        'Watch for late blight in cool, damp spells and act at the very first symptom.',
      ],
    },
    {
      stage: 'fruiting',
      stageLabel: 'Tuber bulking',
      recommendations: [
        'Keep hills intact and soil moist to protect developing tubers from sun and pests.',
        'Avoid deep digging or machinery damage to tubers during field operations.',
        'Remove and destroy plants showing blackleg or wilt to protect neighbours.',
      ],
    },
    {
      stage: 'maturity',
      stageLabel: 'Maturity & harvest',
      recommendations: [
        'Cut or knock down haulms 1–2 weeks before lifting to firm the skins.',
        'Harvest in dry weather and cure tubers in shade for a few days before storage.',
        'Store only sound, dry tubers; sort out damaged and diseased ones before storage.',
      ],
    },
  ],
};
