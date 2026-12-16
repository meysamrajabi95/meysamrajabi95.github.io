# Content sources and migration notes

Source reviewed: October 26, 2026. These notes support future editing; they are not displayed in the website navigation.

## Public source pages

- [Home](https://sites.google.com/view/meysamrajabi/home): biography, portrait, education, methods, academic service, and contact/profile links.
- [Research](https://sites.google.com/view/meysamrajabi/research), [wake dynamics](https://sites.google.com/view/meysamrajabi/research/wd), [VIV](https://sites.google.com/view/meysamrajabi/research/viv), and [flow sensing](https://sites.google.com/view/meysamrajabi/research/fs): research descriptions, figures, and manuscript abstracts.
- [Publications](https://sites.google.com/view/meysamrajabi/publications): five published journal articles, three manuscripts in progress, and three conference contributions with original article/PDF links.
- [Teaching](https://sites.google.com/view/meysamrajabi/teaching) and [physics laboratory](https://sites.google.com/view/meysamrajabi/teaching/physics-lab): teaching roles and documented course semesters.
- [News](https://sites.google.com/view/meysamrajabi/news): August 2024 teaching appointment, November 2023 APS meeting, and October 2023 SOEST Open House.

## Decisions preserved in this version

- The restyled homepage preserves the Google homepage's biography, profile/contact details, education, interests, full methods descriptions, and academic service. The live Google homepage was checked again on October 26, 2026, and matched the initial source snapshot.
- The Research overview covers fluid–structure interactions, vortex-induced vibrations, and flow sensing. The first topic retains the original `research/wake-dynamics/` address and includes the wake studies.
- Meysam Rajabi confirmed his current status as a PhD candidate on December 12, 2026. The 2022 start date refers to the doctoral program.
- The three wake manuscripts retain the source labels “Under submission” or “Under review.” Their full abstracts remain available in expandable sections.
- The source publication list gives “Ersegun Deniz” for the final author of the 2023 INTNAM entry. This was preserved rather than silently changing the bibliographic record; check the proceedings before correcting it.
- The footer's incorrect `mailto:raajjabi@gmail.com` was replaced by the matching address `mailto:rajabimcr@gmail.com`, which is confirmed by the source homepage's contact block.
- The LinkedIn tracking query was removed; the profile path was preserved.
- On December 16, 2026, Meysam confirmed that he has been teaching PHYS 151L and PHYS 170L since Fall 2024. The Teaching page uses this statement in place of the original semester list.
- Fluid Mechanics and Fluid–Structure Interactions are teaching interests. The page presents both as courses in development.
- The B.Sc. source specifies Civil Engineering, Shiraz, Iran (2017), but no university name; this version leaves it unspecified.
- Original images remain unmodified. The portrait is displayed using a responsive crop; the scientific flow image is displayed in full.

## Images used on the site

- `assets/images/meysam-rajabi.jpg`: original portrait from the homepage.
- `assets/images/wake-overview.png`: original cylinder/wall/ridge flow visualization from the wake dynamics page.
- `assets/images/news-aps-group.jpg`: original FSINLD group photograph from the News page.

Other downloaded source images are retained locally in `.scratch/source-images/` for future edits. The previous Research thumbnails remain available at their existing URLs.

## Research card illustrations

The three 1440 × 800 WebP illustrations were made for the Research overview. They are conceptual illustrations and do not report results from the linked papers. The detailed pages retain the original research figures.

- `area-fsi.webp` shows a flexible cantilever bending in a current. Its deflection and the surrounding flow lines are schematic.
- `area-viv.webp` shows a snapshot from a two-dimensional lattice Boltzmann simulation of a freely vibrating cylinder at Re = 140. The spring, arrow and reference positions illustrate transverse motion. Teal and red indicate opposite signs of vorticity.
- `area-sensing.webp` shows a frame from the moving-foil illustration with four illuminated pressure sensors above a ridged wall.

## Fluid–structure interactions introduction

The introduction at `research/wake-dynamics/` uses a 4.8-second schematic of a flexible cylinder clamped at its base. A simplified bending model uses the local relative flow speed to estimate drag. The cylinder keeps its length as it bends. The teal arrows change length with current speed, and the red arrow follows the tip. The surrounding flow lines are illustrative. The animation is independent of the research results below it.

The page plays `fsi-current.mp4` without sound and links to `fsi-current.gif` for the same loop in GIF format. Visitors who prefer reduced motion see `fsi-current.webp` until they press Play.

## Fluid–structure interactions studies

The four studies by Meysam Rajabi and Ersegun D. Gedikli link to their entries on the Publications page. The captions use the figure numbers in the source manuscripts. The images in `assets/images/fsi/` are high-resolution renders of the original figure PDFs. Where only part of a figure is shown, the selected panels retain their original axes, legends and labels.

- *Phase and recovery effects on cylinder wake response to traveling ridges* — Figures 5 and 6 in the revised manuscript show the pressure response at closest approach and the vorticity difference between two ridge heights.
- *Wake-state-dependent cylinder loading during successive body passages* — Figure 13 shows a representative three-dimensional comparison at a clearance of 0.4 cylinder diameters and a gap of one diameter between bodies. The pressure residual ranges come from the four-phase comparison.
- *Wake synchronization and cylinder forces near moving ridges* — Figures 5(a–d) and 3(a,b) show the two synchronized wakes and their force histories. The percentages refer to the nine-case two-dimensional sweep in the main computational domain.
- *Free vibration and energy exchange near a moving ridge train* — Figures 1(a,b) and 2(c,d) show the two motion constraints, cross-flow displacement and trajectories. The mean power changes come from the energy balance over nondimensional times 1200–1600 for the smooth wall and the 4.5-diameter ridge spacing.

The older Google Site images `wake-ridges.png`, `wake-recovery.png` and `wake-successive.png` remain available at their original addresses. The new viewer opens directly from each figure and provides a link to the full-resolution render.

## Vortex-induced vibrations

The VIV overview features one example from [Piezoelectric Modulation of In-Line and Cross-Flow Vortex-Induced Vibrations of a Flexible Cylinder](https://doi.org/10.1016/j.jfluidstructs.2026.104733) by Meysam Rajabi, Ersegun D. Gedikli and Jason M. Dahl. Figure 16 shows measured motion at the lower of the two speeds discussed (Case II, nominal reduced velocity 3.75). The higher-speed comparison uses the same 46 Hz input at a nominal reduced velocity of 5.5. The 2055-pixel-wide image retains all panels from the authors’ figure PDF.

The opening animation uses one cycle from the same two-dimensional spring-mounted cylinder model as the Research overview illustration. It uses 96 velocity fields at Re = 140. The colored field shows opposite signs of vorticity, and short trails follow the computed velocities. The playback speed, spring and reference outlines are illustrative. The flexible-cylinder results start below the introduction. The original Google Site GIF remains available at `assets/images/viv-cylinder.gif`.

## Flow sensing

The Flow sensing introduction shows a NACA 0012 foil heaving, pitching and moving slightly along the flow as small rounded ridges pass underneath. Four colored sensors blink together on the underside of the foil. The light pulses help locate the sensors and are independent of pressure. An illustrative two-dimensional potential-flow panel model supplies the velocities for the tracers and the pressure histories at the sensors. Each trace shows one cycle of pressure fluctuations about its own mean, with the newest value at the right. The traces share a common scale.

This 6.72-second loop illustrates the sensing principle independently of the published cylinder study and the ongoing fixed-foil project. The prescribed motion and idealized flow are specific to the animation. The earlier two-cylinder loop remains available at its original URLs.

The published [cylinder gap study](https://doi.org/10.1016/j.oceaneng.2026.127988) used three-dimensional simulations of stationary, equal-diameter cylinders at Re = 200. The authors’ Figure 5 shows the full pressure field around the sensing cylinder at four gap ratios. The four-point estimate comes from a separate sparse-sensor analysis in the same paper. The original Google Site image remains available at `assets/images/research-sensing.jpg`.

The ongoing foil study asks whether the pressure response distinguishes ridge height from foil–wall separation at equal minimum clearance. The page presents this as an open question. The fixed-foil diagram is the closest-passage view from panel (a) of the study’s original MATLAB geometry figure, `R20A15_setup.pdf`. Its 5% chord clearance applies to the illustrated case.

## Research and News enrichment

The News page uses three photographs from the Google site (`news-teaching.jpg`, `news-aps.jpg`, and `news-aps-group.jpg`). Meysam supplied the SOEST Open House group photo (`news-open-house.png`) directly. Each image retains its original proportions and links to the full-size file.

## College Physics Laboratory feedback

The Teaching page embeds the same Google comment form and public response sheet as the [original Physics Lab page](https://sites.google.com/view/meysamrajabi/teaching/physics-lab), verified on October 26, 2026. The original form and sheet remain connected; their content and sharing settings were not changed. Direct links accompany both embeds. No test response was submitted.

- Form: `https://docs.google.com/forms/d/e/1FAIpQLSdeqWFD6kUnnWq6eWy_3z_05Qnva1FZvGqVCNeZlY3uO57ARA/viewform`
- Public comments: `https://docs.google.com/spreadsheets/d/1cPm-YaDHAC9wuaJipoqEdO4t_N9rGhff9kX9Cbl0ua0/htmlembed`

The form has one comment field, with names and email addresses optional. The page explains that submitted comments are public. These are open-ended comments, not numerical teaching evaluations; no ratings or survey statistics were added. The course/semester labels in the Google page's carousel belong to classroom photographs.

## Latest manuscript addition

On November 8, 2026, the user supplied the title “Free vibration and energy exchange near a moving ridge train” and requested the status “Under submission.” It appears first under Manuscripts in progress. The exact title and author line (Meysam Rajabi and Ersegun D. Gedikli) were verified against the local manuscript dated October 30, 2026. The entry includes an unpublished BibTeX citation; no intended journal, abstract, or document link was added.

## Homepage cylinder wake

The portrait animation uses a two-dimensional lattice Boltzmann simulation of flow past a fixed circular cylinder at Re = 165, generated for this website. The cylinder spans 36 grid cells in a domain 22 diameters long and 12 diameters wide. The simulation uses a uniform inlet, a convective outlet, periodic transverse boundaries and a no-slip cylinder. The transverse velocity two diameters downstream gave a shedding period of about 5.05 D/U.

`assets/cylinder-flow.bin` contains 16 velocity and vorticity fields from a half cycle and the starting positions of the tracers. `assets/portrait-wake.js` reflects the fields for the other half cycle and moves tracers from 60 upstream sources. The 36 inner sources show the shedding vortices. The 24 outer sources trace the flow around the wake. The display interpolates tracer positions between simulation steps and compresses the downstream view to fit the available space. The colors, playback speed and spacing are illustrative. The animation is independent of the data in the research papers.

## Style revision

The user requested a style similar to https://b-fg.github.io/publications. The new styles use Inter typography, a light neutral header, cyan accents, compact numbered publication lists, and colored publication controls. The implementation is original; no reference-site scientific content, branding, or citation metrics were copied. The homepage content remains from Meysam's Google site.

Inter is hosted locally from Google Fonts with its SIL Open Font License in `assets/fonts/OFL.txt`. The site has no remote font or script dependency. The three images above are used on the home, research, and news pages respectively.
