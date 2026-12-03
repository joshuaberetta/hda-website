---
title: Home
description: "iMMAP, CartONG, Humanitarian OpenStreetMap Team and Kobo: connecting data, maps and expertise for humanitarian action."
sections:
  - type: hero
    id: about
    title: Connecting data, maps and expertise for humanitarian action.
    highlight: humanitarian action.
    subtitle: The Humanitarian Data Alliance brings together four organisations with complementary strengths in data collection, open mapping, geospatial analysis and information management. Together we provide more coordinated, agile and effective support to humanitarian actors.
    links:
      - { label: Explore what we do, href: /what-we-do }
      - { label: Meet the members, href: /members, variant: outline }
    pins:
      - { title: Rapid mapping, body: Base map updated by community mappers, label: "12.6°N 8.0°W · 48 h" }
      - { title: Needs assessment, body: "1,240 household surveys collected offline", label: "4.9°S 29.6°E · field data" }

  - type: members
    id: members
    eyebrow: A stronger alliance
    title: Four members. One shared purpose.
    links:
      - { label: Read more about our members, href: /members, variant: arrow }

  # One piece of work picked by each member. Placeholders until each org sends theirs.
  - type: examples
    id: examples
    eyebrow: Our work
    title: Four organisations. One range of skills.
    intro: One recent piece of work from each member, to show what the Alliance can bring to a response.
    items:
      - member: immap
        place: Lebanon · 2026
        title: Making local response efforts visible
        body: Working with the Lebanon Humanitarian and Development Forum and H2H consortium partners, iMMAP supported information management assessments, coordination mapping, and “Who does What, Where” products. This work helped make local organizations’ activities more visible and identify priorities for technical support during the emergency response.
        image: /images/uploads/immap-lebanon-3w-2026.webp
        href: https://immap.org/country-programs/lebanon
      - member: cartong
        place: DRC · 2025
        title: Strengthening the localization of humanitarian response through data
        body: "CartONG has developed KOLData with CONAFOHD, the forum of DRC national NGOs: a digital hub displaying information on local actors’ humanitarian activities. The platform and project support their data capacity strengthening, and their advocacy for localization."
        image: /images/uploads/cartong-koldata-drc.webp
        href: https://www.cartong.org/en/2025/05/06/cartong-h2h-network-strengthen-response-drc/
      # Drafted from HOT's project page, one of the examples Jessie Pechmann suggested in the
      # review (1 Dec 2026). Photo: HOT mapathon in Lebanon (sent 3 Dec 2026). Placeholder
      # until HOT confirms the text.
      - member: hot
        place: Lebanon · 2025
        title: Mapping buildings to assess damage in southern Lebanon
        body: With OSM Lebanon, the Lebanese Red Cross, UNOSAT and Oregon State University, and funding from the H2H Network, HOT mapped pre-conflict building footprints in southern Lebanon. The open data gave responders a baseline for damage assessments, and OpenStreetMap became the leading source of building data in four southern districts.
        image: /images/uploads/hot-mapathon-lebanon.webp
        href: https://www.hotosm.org/en/projects/collaborative-approaches-to-mapping-damage-in-lebanon/
        placeholder: true
      - member: kobo
        place: Jamaica · 2025
        title: Supporting frontline organisations after Hurricane Melissa
        body: After the Category 5 storm, Kobo deployed to Kingston and Montego Bay and worked with the Government of Jamaica, UNDAC, OCHA, IOM, MapAction and Atlas Logistique. Custom forms, dashboards and an offline field server helped more than 20 organisations share the data behind their aid distribution.
        image: /images/uploads/kobo-hurricane-melissa-jamaica.webp

  - type: layers
    id: services
    eyebrow: What we do
    title: Complementary expertise, delivered as one.
    intro: Disconnected systems and duplicated efforts limit collective impact. The Alliance aligns our services so humanitarian actors can reach the right expertise through a single, coordinated entry point.
    background: stone
    items:
      - { label: Layer 04, title: Information management & analysis, icon: chart, body: "Turning raw data into products, dashboards and analysis that inform timely decisions." }
      - { label: Layer 03, title: Data collection & management, icon: form, body: "Field-ready digital data collection, cleaning and management, with responsible-data safeguards built in." }
      - { label: Layer 02, title: Mapping & geospatial, icon: map, body: "Open, community-generated base maps, remote sensing and GIS analysis that show where needs are." }
      - { label: Layer 01 · the ground, title: Capacity strengthening, icon: people, body: "Training and accompaniment that builds lasting local expertise, leadership and ownership." }
    hint: Switch a service off to see what the picture loses without it.
    links:
      - { label: See all our services, href: /what-we-do, variant: arrow }

  - type: lifecycle
    eyebrow: Across the crisis lifecycle
    title: From preparedness to recovery, and every stage between.
    items:
      - { phase: Before, title: Preparedness, body: "Baseline data, maps and trained local teams in place before a crisis hits." }
      - { phase: Onset, title: Rapid response, body: "Coordinated surge support so responders get the right data, fast." }
      - { phase: Protracted, title: Sustained operations, body: "Reliable information management for protracted and forgotten crises." }
      - { phase: After, title: Early recovery, body: "Handover to local actors, with tools and skills that stay." }

  - type: commitments
    id: commitments
    eyebrow: Our commitments
    title: Collaboration creates more value than any of us can alone.
    intro: The values the four members signed up to in their memorandum of understanding.
    items:
    - title: Independence and neutrality
      icon: compass
      body: Services that are impartial and guided only by humanitarian needs, free from political, commercial or institutional influence.
    - title: Collaboration over competition
      icon: link
      body: Cooperation, knowledge sharing and joint problem-solving come before competing for visibility or resources.
    - title: Equity
      icon: scale
      body: Data and services that serve the people most often left out, with local actors able to take part, lead and benefit.
    - title: Open and responsible data
      icon: shield
      body: Data as open as possible and as protected as necessary.
    - title: Trust and transparency
      icon: eye
      body: Open decision-making, resource allocation and reporting, so partners and stakeholders can rely on us.
    - title: Common cause
      icon: heart-handshake
      body: Outcomes, lessons and challenges belong to the Alliance as a whole, not to any one member.
    links:
    - label: Our values and operating principles
      href: /commitments
      variant: arrow

  - type: quote
    quote: People will always come before data.
    body: "Every dataset, map, analysis and tool must ultimately serve a greater purpose: enabling faster, more informed and more accountable decisions for communities affected by crises."

  # Each member can list more than one figure: we measure different things.
  - type: stats
    id: reach
    eyebrow: Combined reach
    title: Built on decades of work in the field.
    items:
      - { member: kobo, value: "32,000+", label: organisations use KoboToolbox in 220+ countries and territories }
      - { member: kobo, value: "20M+", label: surveys collected every month }
      - { member: hot, value: "758K+", label: community mappers in the HOT network }
      - { member: immap, value: "80+", label: partners supported with information management }
      - { member: cartong, value: 420 maps, label: produced for MSF and other humanitarian organizations (2025) }
      - { member: cartong, value: "25", label: training sessions and webinars delivered to humanitarians (2025) }
      - { member: cartong, value: "90", label: volunteers supporting small and local CSOs with data }
    note: Each member measures something different, so these figures are not added together. Figures from member websites and annual reports, September to December 2026; each member is choosing the figures that matter most to them.
    tbc: true

  - type: split
    id: hila
    eyebrow: An Alliance collaboration
    title: "HILA: measuring humanitarian information ecosystems"
    background: mist
    fold: true
    graphic: worldmap
    imagePosition: left
    body: |
      The **Humanitarian Information Landscape Assessment (HILA)** is the first global, standardised and continuously updated measure of humanitarian information ecosystems. It was developed by iMMAP, CartONG, HOT and Kobo, with the support and endorsement of ICVA, InterAction, the H2H Network and Sphere.

      A short online survey (under 20 minutes) asks people working in or supporting a humanitarian response about five dimensions of the information around them: **availability, accessibility, quality, use and awareness**. It runs every six months, so it tracks change instead of taking a one-off snapshot, and gives leaders, donors and partners comparable evidence to guide investment, coordination and response.

      Open to cluster information managers, analysts, coordinators, programme managers and decision-makers, at UN agencies, international and local NGOs and the Red Cross and Red Crescent. The first results are now available at hila-survey.org.
    links:
      # The survey form is closed between rounds; link it again when the next round opens.
      - { label: Visit hila-survey.org, href: "https://hila-survey.org" }

  - type: news
    id: news
    eyebrow: News & events
    title: What’s happening
    limit: 3

  - type: contact
    id: contact
    eyebrow: Work with us
    title: Planning a response or facing a data challenge?
    body: Tell us what you need. We’ll connect you with the right expertise across the Alliance.
---
