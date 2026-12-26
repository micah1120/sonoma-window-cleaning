import { env } from '@/env'

export const siteConfig = {
  name: env.appName,
  logo: '/images/sonoma-logo.png',
  tagline: 'Family owned since 1977',
  description:
    'Commercial and residential window cleaning, plus premium screen cleaning and repair.',
  established: 1977,
  heroImage: '/images/oasis-home-craftsman-4k.jpg',
  heroImageAlt:
    'A Craftsman bungalow with a front porch, stone columns, and clean glass at golden hour.',
  companyVanImage: '/images/oasis-company-van.jpg',
  companyVanImageAlt:
    'A white Sonoma Window Cleaning van parked at an angle in front of a residential home.',
  bookingUrl:
    'https://book.squareup.com/appointments/q11i1a5420fh47/location/L1PWHG1D8SHS4/services',
  contact: {
    phone: '(555) 555-0197',
    email: 'hello@oasiswindowcleaning.com',
    hours: 'Mon–Fri 7am–6pm · Sat by appointment',
    serviceArea:
      'Homes and businesses across the greater metro, with regular routes in surrounding towns.',
  },
  process: [
    {
      step: '01',
      title: 'Tell us what you need',
      body: 'Pick a service, share the address, and choose a day. Use the estimate tool for a ballpark before we confirm on site.',
    },
    {
      step: '02',
      title: 'We plan the visit',
      body: 'Crew size, ladders, and timing are set from your property type. Commercial routes respect your hours; homes get a call-ahead window.',
    },
    {
      step: '03',
      title: 'On-site detail',
      body: 'Glass, frames, and tracks are cleaned with drop cloths and care. Screens come out only when that service is booked.',
    },
    {
      step: '04',
      title: 'Same standard next time',
      body: 'Many customers move to a seasonal or monthly rhythm so the view stays clear without another round of scheduling.',
    },
  ],
  companyValues: [
    {
      title: 'The same crew',
      body: 'Routes are run by people who know the building or the street, not a different team every month.',
    },
    {
      title: 'Glass you do not notice',
      body: 'The goal is light without streaks, frames without drips, and a house or storefront that looks cared for.',
    },
    {
      title: 'Screens as part of the job',
      body: 'When mesh tears or sags, we repair it in the same visit instead of sending you elsewhere.',
    },
    {
      title: 'Local since 1977',
      body: 'Three generations of one family business, still answering the phone and still on the glass.',
    },
  ],
  testimonials: [
    {
      quote:
        'They have cleaned our storefront glass for years. Openings stay sharp and we never rearrange the floor for their crew.',
      attribution: 'Corner retail, downtown',
    },
    {
      quote:
        'Seasonal visits on the house mean we stop thinking about the windows. They are in, out, and careful with the garden beds.',
      attribution: 'Residential client',
    },
    {
      quote:
        'They replaced torn screens and washed everything else the same afternoon. One call, one trip.',
      attribution: 'Home + screen repair',
    },
  ],
  nav: [
    { label: 'Home', href: '/' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ],
  services: [
    {
      id: 'commercial',
      label: 'Commercial',
      title: 'Commercial Window Cleaning',
      description: 'Storefronts, offices, and multi-story buildings.',
      href: '/services/commercial',
      image: '/images/oasis-commercial-storefront-4k.jpg',
      imageAlt:
        'A navy storefront with tall glass windows, double doors, and sidewalk tables in morning light.',
      overview:
        'Storefronts and offices stay presentable when the glass is invisible. We clean commercial panes on a schedule that respects your hours, your tenants, and the way light hits the facade.',
      details:
        'Routes cover retail glass, lobbies, and mid-rise buildings. We work around opening times, use the right access for each height, and leave frames and sills as considered as the glass itself.',
      includes: [
        'Exterior glass on retail fronts and entry systems',
        'Lobby and common-area interior panes by arrangement',
        'Scheduled routes (weekly, bi-weekly, or monthly)',
        'High-reach work planned with ladders or lift access',
        'Frame and sill wipe-down included on each visit',
      ],
      idealFor: [
        'Retail and restaurant storefronts',
        'Professional offices and medical suites',
        'Property managers with multiple tenants',
        'Buildings that need after-hours or early-morning visits',
      ],
      faqs: [
        {
          question: 'Do you work while we are open?',
          answer:
            'Yes. We stage around foot traffic and entries, and we can shift to before or after hours when the building requires it.',
        },
        {
          question: 'How is commercial pricing calculated?',
          answer:
            'Quotes are a range of $1–$5 per pane on average, based on pane count, with a $25 minimum for outside glass. Inside glass adds 70% of the outside total when you include it.',
        },
        {
          question: 'Can one contract cover several locations?',
          answer:
            'We run multi-stop routes for managers with several addresses. Tell us the list and we will align frequency and billing.',
        },
      ],
      highlights: [
        {
          title: 'Storefront glass',
          body: 'Plate glass, entries, and display windows cleaned so the interior reads clearly from the sidewalk.',
        },
        {
          title: 'Offices and lobbies',
          body: 'Interior and exterior panes for professional buildings, including regular maintenance routes.',
        },
        {
          title: 'Height and access',
          body: 'Ground floor through multi-story work, planned around ladders, lifts, and building rules.',
        },
        {
          title: 'After-hours visits',
          body: 'Early and evening appointments so customers and staff are not working around our crew.',
        },
      ],
    },
    {
      id: 'residential',
      label: 'Residential',
      title: 'Residential Window Cleaning',
      description: 'Homes, estates, and regular maintenance plans.',
      href: '/services/residential',
      image: '/images/oasis-residential-modern-hero-4k.jpg',
      imageObjectPosition: '42% 32%',
      imageAlt:
        'Golden-hour modern Sonoma home with black-framed floor-to-ceiling glass.',
      overview:
        'Homes look finished when the glass is quiet. We clean interior and exterior windows with the same care we would want on our own place, from first-floor sliders to tall gable panes.',
      details:
        'Most families start with a full detail, then settle into a seasonal or monthly rhythm. We mind the paint, the screens, and the tracks, and we leave the house the way we found it.',
      includes: [
        'Exterior panes on all accessible levels',
        'Interior glass on the same visit when requested',
        'Sill and track wipe-down',
        'Screens removed, labeled, and reinstalled when booked',
        'Drop cloths on floors and furniture below the work',
      ],
      idealFor: [
        'Spring and fall full-house details',
        'Monthly or quarterly maintenance plans',
        'Pre-event or pre-listing sparkle',
        'Two-story homes with planned ladder access',
      ],
      faqs: [
        {
          question: 'Do I need to be home?',
          answer:
            'For exterior-only work, many customers give gate or access notes. Interior glass needs someone on site to let us in.',
        },
        {
          question: 'How do you price by home size?',
          answer:
            'Square footage and story count set the visit. Smaller homes have a minimum service fee; larger bands are quoted in ranges.',
        },
        {
          question: 'What about privacy?',
          answer:
            'Crews stay in the rooms with windows being cleaned. We do not open unrelated blinds or move personal items beyond what the glass needs.',
        },
      ],
      highlights: [
        {
          title: 'In and out',
          body: 'Interior and exterior glass, including tracks, sills, and the frames around them.',
        },
        {
          title: 'Maintenance plans',
          body: 'A repeating visit so the view stays clear without you having to remember to call.',
        },
        {
          title: 'Homes of every scale',
          body: 'Single-story houses through larger estates, with access planned before we arrive.',
        },
        {
          title: 'A light touch',
          body: 'Drop cloths, careful ladders, and a crew that treats the property as a private home.',
        },
      ],
    },
    {
      id: 'screens',
      label: 'Screens',
      title: 'Screen Cleaning & Repair',
      description: 'Premium screen care, repair, and replacement.',
      href: '/services/screens',
      image: '/images/oasis-window-screens-hero-4k.jpg',
      imageObjectPosition: 'center 42%',
      imageAlt:
        'A Craftsman home at golden hour with charcoal mesh screens in white window frames and a removable screen panel leaned on the porch railing.',
      overview:
        'Screens are the part of the window people notice only when they fail. We clean, repair, and replace mesh so the breeze stays in and the dust stays out.',
      details:
        'Torn corners, bent frames, and pet damage are everyday work. We match mesh and frame color when we can, and we reinstall each screen in the opening it came from.',
      includes: [
        'Mesh wash and dry on removed screens',
        'Spline and corner patch repairs when mesh is still sound',
        'New mesh or frame build when repair is not economical',
        'Screen doors sized by height and width tiers',
        'Reinstall with each screen returned to its original opening',
      ],
      idealFor: [
        'Pet tears and loose mesh',
        'Seasonal screen cleaning with window service',
        'Rental turnovers and move-in refreshes',
        'Aging aluminum frames that still have good structure',
      ],
      faqs: [
        {
          question: 'Can you match existing mesh?',
          answer:
            'We carry standard charcoal and gray meshes. Unusual colors are matched when stock allows; we note it on the quote when a special order is needed.',
        },
        {
          question: 'Do you need the old screen?',
          answer:
            'Yes when possible. It tells us the opening size and frame type. If it is missing, we measure on site.',
        },
        {
          question: 'Can screen work happen without window cleaning?',
          answer:
            'Yes. Screen-only visits are available. Most customers pair them with glass so everything goes back in together.',
        },
      ],
      highlights: [
        {
          title: 'Cleaning',
          body: 'Mesh washed and dried so daylight comes through without a gray film.',
        },
        {
          title: 'Repair',
          body: 'Small tears, loose spline, and bent corners repaired before a full replacement is needed.',
        },
        {
          title: 'Replacement',
          body: 'New mesh or a new frame when the old one has given up, fitted back to the same opening.',
        },
        {
          title: 'Paired with glass',
          body: 'Most screen visits happen alongside a window cleaning, so everything goes back in one trip.',
        },
      ],
    },
    {
      id: 'gutters',
      label: 'Gutters',
      title: 'Gutter Cleaning',
      description: 'Roofline gutters, downspouts, and seasonal flush-outs.',
      href: '/services/gutters',
      image: '/images/oasis-gutters-hero-4k.jpg',
      imageObjectPosition: '35% center',
      imageAlt:
        'Golden-hour view of a Sonoma craftsman home with white gutters along the eaves, autumn leaves in the trough, and a downspout on the corner.',
      overview:
        'Clogged gutters push water where it should not go. We clear leaves and grit from the troughs, flush the downspouts, and walk the roofline so the system drains the way it was built to.',
      details:
        'Most visits are a full perimeter clean on single- and two-story homes. We bag debris, check obvious sags or separations, and note anything that needs repair before the next storm.',
      includes: [
        'Hand scoop and flush of open-top and covered gutters',
        'Downspout clearing and flow check at ground level',
        'Bagged debris removed from the property',
        'Quick visual check of hangers and end caps',
        'Optional roof blow-off when paired with a window visit',
      ],
      idealFor: [
        'Fall leaf load before winter rains',
        'Spring clean-out after pollen and needles',
        'Pre-sale or inspection touch-ups',
        'Homes with heavy tree cover along the eaves',
      ],
      faqs: [
        {
          question: 'Do you need access inside the house?',
          answer:
            'Usually not. We work from ladders along the exterior. If an interior downspout access panel exists, we will ask before opening it.',
        },
        {
          question: 'How do you price gutter cleaning?',
          answer:
            'Quotes are based on linear feet of gutter on the home, with a minimum visit size. We confirm measurements on site when the layout is unusual.',
        },
        {
          question: 'Can gutters be done the same day as windows?',
          answer:
            'Yes. Many customers add gutters when we are already on site for glass. One trip, one crew lead.',
        },
      ],
      highlights: [
        {
          title: 'Full perimeter',
          body: 'Troughs and downspouts along the reachable roofline, not just the front elevation.',
        },
        {
          title: 'Downspout flow',
          body: 'Each run is flushed so water exits where it should, not back into the fascia.',
        },
        {
          title: 'Seasonal rhythm',
          body: 'Twice-a-year visits are common on tree-lined streets; we can set a recurring schedule.',
        },
        {
          title: 'Paired with glass',
          body: 'Add gutter cleaning to a window visit so ladders and access are already in place.',
        },
      ],
    },
    {
      id: 'gutter-guards',
      label: 'Gutter guards',
      title: 'Gutter Guard Installation',
      description: 'Micro-mesh guards sized, seated, and secured to your roofline.',
      href: '/services/gutter-guards',
      image: '/images/oasis-gutter-guards-hero.jpg',
      imageAlt:
        'Cutaway of a micro-mesh gutter guard shedding leaves while water flows into the gutter.',
      overview:
        'Open gutters collect leaves; mesh guards let rain through and keep debris out. We measure each run, trim guards to length, seat them under the first shingle course, and clip the forward edge to the gutter so the system stays quiet in wind and storms.',
      details:
        'Most installs use rigid stainless micro-mesh panels with an aluminum frame— the style that slides under shingles and hooks the outer lip. Corners and inside miters are cut on site so water still drains to the downspouts without gaps.',
      includes: [
        'On-site measure of gutter linear feet and outlet placement',
        'Micro-mesh panel layout, mitered corners, and end caps',
        'Back edge tucked under starter shingles where the roof allows',
        'Front clip or screw-down per manufacturer spec on the gutter lip',
        'Debris blow-off of the roof edge before panels go down',
        'Walk-through of care and what to expect in the first storms',
      ],
      idealFor: [
        'Heavy oak, pine, or maple cover along the eaves',
        'Homes tired of twice-yearly scoop-and-flush cleaning',
        'New roof or gutter replacement while scaffolding is up',
        'Inside corners and long straight runs that clog first',
      ],
      faqs: [
        {
          question: 'What style of guard do you install?',
          answer:
            'We work with rigid aluminum-frame micro-mesh—the corrugated stainless screen that handles fine grit. Other profiles can be quoted if you already purchased material.',
        },
        {
          question: 'Will guards eliminate cleaning forever?',
          answer:
            'Guards cut maintenance sharply; pollen and roof grit can still sit on the mesh. Many customers plan a light rinse every year or two instead of full trough cleaning.',
        },
        {
          question: 'Can you install the same visit as window cleaning?',
          answer:
            'Often yes when ladder access is already set. Guards take longer per foot than a cleaning, so we confirm crew size and hours on the quote.',
        },
        {
          question: 'How is installation priced?',
          answer:
            'Quotes follow linear feet of gutter, with a minimum visit length. Inside and outside corners are counted in the layout—we confirm on site if the map is unusual.',
        },
      ],
      highlights: [
        {
          title: 'Micro-mesh',
          body: 'Fine stainless weave sheds needles and grit while passing fast rainfall.',
        },
        {
          title: 'Shingle-tucked',
          body: 'The rear flange slides under the first course so water follows the roof plane.',
        },
        {
          title: 'Mitered corners',
          body: 'Inside and outside corners are trimmed so mesh meets without a gap at the turn.',
        },
        {
          title: 'Pair with cleaning',
          body: 'Best results when troughs are flushed first—we can bundle both on one trip.',
        },
      ],
    },
    {
      id: 'solar',
      label: 'Solar',
      title: 'Solar Panel Cleaning',
      description: 'Roof, ground, and canopy arrays washed so the cells can work.',
      href: '/services/solar',
      image: '/images/oasis-solar-hero-4k.jpg',
      imageObjectPosition: '48% 28%',
      imageAlt:
        'Golden-hour white farmhouse with a dark solar array on a standing-seam roof.',
      overview:
        'Dust, pollen, and bird droppings sit on the glass and steal output. We wash solar arrays the way we wash windows: pure water, soft brushes, and a path across the modules that does not walk the frames.',
      details:
        'Most visits are a full array rinse on pitched roofs, flat commercial roofs, ground fields, and carport canopies. We work from the eave or the row ends, note cracked glass or loose racking, and leave the modules ready for the next clear day.',
      includes: [
        'Pure-water wash of each module face',
        'Frame and rail wipe where mineral film has built up',
        'Bird debris cleared from the low edge of the array',
        'Visual check for cracked glass, lifted clamps, and shading growth',
        'Ground-mount rows and carport canopies on the same rate',
      ],
      idealFor: [
        'Pitched roofs with a full sun array',
        'Ground fields and pole mounts along a drive',
        'Carport and canopy panels over parking',
        'Flat commercial roofs with tilted racks',
      ],
      faqs: [
        {
          question: 'Do you walk on the panels?',
          answer:
            'No. We work from the roof edge, a ladder, or the ground between rows. If a module can only be reached by stepping on glass, we stop and tell you.',
        },
        {
          question: 'How do you price an array?',
          answer:
            'Quotes are by panel count, with a minimum visit size. Roof pitch and height are confirmed on site when the layout is unusual.',
        },
        {
          question: 'Can solar be done with the windows?',
          answer:
            'Often yes. If we are already on the roof for gutters or glass, the array can go on the same trip when the water and access line up.',
        },
      ],
      highlights: [
        {
          title: 'Roof arrays',
          body: 'Modules on a pitched roof, washed from the eave without stepping on the glass.',
        },
        {
          title: 'Ground fields',
          body: 'Rows on posts, walked from the aisles so every face gets the same rinse.',
        },
        {
          title: 'Carports',
          body: 'Canopy panels over a drive or lot, reached from the open sides.',
        },
        {
          title: 'Flat roofs',
          body: 'Tilted racks on commercial roofs, cleaned row by row between the parapets.',
        },
      ],
    },
    {
      id: 'holiday-lights',
      label: 'Holiday lights',
      title: 'Holiday Lighting',
      description: 'Seasonal roofline, trim, and landscape lighting you own.',
      href: '/services/holiday-lights',
      image: '/images/oasis-holiday-lights-hero.jpg',
      imageAlt:
        'A home at dusk with warm white roofline lights and wrapped shrubs along the walk.',
      overview:
        'We focus on clean roofline runs, window and door trim, wrapped shrubs and trees, and a few elegant accent pieces—not a cluttered yard. Work orders are seasonal only: book by October 1 so we can order materials, schedule your install window, and take everything down when the season ends.',
      details:
        'Installs run October through the second week of December. A project deposit is required up front for supplies; you own the lights and decor, and we custom-fit, install, and remove them. Shrubs, trees, and accent decor are quoted per project after we walk the property—best to start planning in summer so October slots stay open.',
      includes: [
        'Roofline, door trim, and window outline lighting',
        'Walkway and architectural accent planning',
        'Shrubs and trees wrapped to a clean, even density',
        'Warm white or clear LED sets sized to your fascia and trim',
        'Professional install, testing, and seasonal take-down',
        'Labeled storage guidance; products remain yours after the season',
      ],
      idealFor: [
        'Homeowners who want a refined roofline without DIY ladder time',
        'Entries and windows framed for the holidays',
        'Front shrubs and trees with even wrap lighting',
        'Walkways and pillars with simple accent decor',
      ],
      faqs: [
        {
          question: 'When do I need to book?',
          answer:
            'Work orders must be in by October 1. Installs begin in October and wrap by the second week of December. Summer planning helps us hold your week and order the right footage.',
        },
        {
          question: 'How is roofline and trim priced?',
          answer:
            'Roofline, door trim, and window outlines are $12 per linear foot, materials and labor included. Your quote adds the feet we measure on site for each run.',
        },
        {
          question: 'What about shrubs, trees, and accents?',
          answer:
            'Landscape wraps and accent decor are priced per project after we see the plant sizes and layout. We include that line on your proposal separately from the per-foot trim work.',
        },
        {
          question: 'Do you store my lights?',
          answer:
            'You own the products we install. The deposit covers purchasing them; we do not store client-owned sets off site.',
        },
        {
          question: 'Is holiday lighting year-round?',
          answer:
            'No—this is a seasonal service only. We install for the winter display and take it down at the end of the season.',
        },
      ],
      highlights: [
        {
          title: 'Roofline first',
          body: 'Even C9 or mini runs along eaves and gables—the core of the look.',
        },
        {
          title: 'Windows & doors',
          body: 'Outline trim and entries so the facade reads at night without overdoing it.',
        },
        {
          title: 'Landscape wrap',
          body: 'Shrubs and trees wrapped with consistent spacing and clean lead wires.',
        },
        {
          title: 'Plan in summer',
          body: 'October fills quickly; early deposits lock materials and install week.',
        },
      ],
    },
  ],
} as const

export type ServiceId = (typeof siteConfig.services)[number]['id']