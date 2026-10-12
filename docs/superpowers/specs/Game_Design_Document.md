# GTA: UofT — Game Design Document

Grand Theft Academia

Version 2.1 — Revised Design and Platform Constraints

## Changes from Version 2.0

Version 2.1 writes eight design changes and one set of platform constraints into Version 2.0. Each change has a number, C1 to C9, and every place it touches carries that number, so any single change can be dropped without the others. Sections not listed below keep Version 2.0’s wording.

| # | Change | Sections | Why |
| --- | --- | --- | --- |
| C1 | The semester is a hard clock. Each day has time slots, and money, GPA and sleep cannot all be kept up. | 1.1, 1.2, 2.2, 6.1, 10.1, 10.4, 10.5 (new), 15.2 | It makes “One semester to survive” a rule of play. |
| C2 | The sublandlord is the lowest rung of Meridian Urban’s housing business. | 1.1, 3.1, 3.2, 3.3, 4.6 (new), 13.1 | Two storylines become one, and the protagonist gets a personal reason to care about the creek. |
| C3 | Campus Attention is bureaucratic escalation: emails that climb to the Dean’s Office, then a hearing. The player loses attention by blending into a crowd. | 2.1, 10.2, 13.1, 18 | It is a wanted system only a university could have. |
| C4 | A lecture is a stealth level. A cold-call tests only what the professor said ten seconds ago. | 1.1, 7.1 to 7.5 | Lectures get a mechanic, and no real knowledge is needed. |
| C5 | Factions get a college axis. College is belonging, faculty is skills, and the jokes use pain points only UofT has. | 1.1, 1.3, 5.1, 5.2, 5.4, 5.5 (new), 10.3, 18 | The six factions’ jokes would fit any university. |
| C6 | The Fixer’s betrayal becomes a loop. Nine years ago he was the protagonist, and a second playthrough swaps the roles. | 3.3, 4.2, 14.3, 14.4 (new), 18 | A betrayal by a man called The Fixer can be guessed from his name. |
| C7 | The protagonist is written as one specific person, and the mother’s video call becomes a mechanic. | 4.1, 13.1 | The video call is the strongest detail in Version 2.0 because it is specific. |
| C8 | Scope is cut to Welcome Week plus one signature mechanic. | 3.3, 13.1, 16, 18 | Thirteen systems are too many for one person or a small team, and for a smooth browser game. |
| C9 | A new section sets the platform constraints: browser, Three.js, performance rules, pure static site, free hosting. | 1.1, 1.2, 7.1, 11.1, 15.1, 15.3, 17 (new), 18 | Everything has to run in the browser, run smoothly, and stay deployable for free. |

Sections 17, 18 and 19 of Version 2.0 are now Sections 18, 19 and 20, to make room for the new Section 17.

Where a change leaves a choice open, the choice is listed in Section 19 and is not decided here. Section 19 therefore changes too: items 1, 6 and 7 are reworded, and items 13 to 21 are new.

## 1. Game Overview

### 1.1 Core Concept

GTA: UofT is a single-player, open-world university satire game set in a fictionalized version of the University of Toronto St. George campus. It runs in a web browser (see Section 17). (C9)

The player controls a newly arrived first-year university student who comes to Toronto expecting a normal university experience. However, during the first week, the protagonist gets scammed by a sublandlord and loses their rental deposit.

With tuition and rent deadlines approaching and almost no money left, the protagonist begins accepting increasingly ridiculous campus errands and jobs.

What initially appears to be ordinary student survival gradually becomes a much larger adventure involving student factions, campus rivalries, underground infrastructure, and a fictional real-estate technology company attempting to redevelop the land associated with the buried Taddle Creek.

The sublandlord turns out to be the lowest rung of that same company’s housing business, so the lost deposit and the buried creek are one story. (C2)

The game combines:

- GTA-style open-world exploration.
- Player-driven mission navigation.
- A semester that runs as a hard clock, with money, GPA and sleep competing for the same hours. (C1)
- College and faculty student factions and territory systems. (C5)
- University life simulation.
- Lectures played as stealth levels, and random campus events. (C4)
- Student culture and academic satire.
- A larger narrative involving corporate greenwashing and campus redevelopment.

### 1.2 Core Design Philosophy

The game should feel like a living university campus rather than a sequence of disconnected missions.

The player should be able to:

- Freely explore the UofT campus.
- Travel between missions independently.
- Join or build relationships with different student factions.
- Attend lectures and experience unexpected classroom events.
- Participate in student activities and campus rivalries.
- Encounter random events while exploring.
- Earn money through missions and side activities.
- Discover hidden campus locations and stories.

Main missions drive the narrative, while the open world creates opportunities for emergent gameplay.

Two rules sit above every item in this list:

- The semester ends. The player cannot do everything, so each choice costs another (see 10.5). (C1)
- Every feature has to run in the browser, run smoothly, and keep the game deployable for free (see Section 17). (C9)

### 1.3 Tone and Style

The game is a comedy and satire, not a serious crime thriller.

Its humour comes from recognizable university experiences:

- Academic pressure.
- Tuition and rent.
- Group projects.
- Internship anxiety.
- Library seat competition.
- Professors randomly asking questions.
- Student society rivalries.
- TTC delays.
- Toronto weather.
- Campus geese and raccoons.
- International student experiences.

Most of these exist at every university. The jokes should lean on the ones only UofT students recognize, such as POSt and ACORN. (C5)

The game should make fun of university systems, corporate language, bureaucracy, and everyday student frustrations without targeting real individuals or marginalized groups.

## 2. World and Setting

### 2.1 Main Setting

The game takes place in a fictionalized version of the University of Toronto St. George campus and surrounding Toronto streets.

Important locations include:

- Front Campus.
- King’s College Circle.
- Convocation Hall. (C3)
- Robarts Library.
- Bahen Centre.
- Myhal Centre.
- Sandford Fleming Building.
- Sidney Smith Hall.
- Rotman School of Management.
- Medical Sciences Building.
- University College.
- Hart House.
- Philosopher’s Walk.
- Knox College.
- Soldiers’ Tower.
- Spadina Avenue.
- College Street.
- Harbord Street.

The map should prioritize recognizable campus geography and meaningful gameplay locations over perfect geographical completeness.

### 2.2 Seasonal World

The game progresses across an academic semester.

The semester is also the game’s clock, and it runs out (see 10.5). (C1)

**September — Welcome Week**

- Green trees and warm weather.
- New students exploring campus.
- Club recruitment events.
- Busy student areas.
- Campus geese becoming territorial.

**October–November — Midterms**

- Autumn leaves.
- Colder weather.
- Midterm stress.
- Halloween events.
- More crowded libraries.
- Increased academic pressure.

**December — Finals**

- Snow and winter weather.
- Students studying everywhere.
- Longer queues at coffee shops.
- More exhausted NPCs.
- Exam-related random events.
- Snowball fights and winter activities.

Seasonal changes should eventually affect gameplay, not just visual appearance.

Examples:

- Snow makes bicycle handling more difficult.
- NPCs wear seasonal clothing.
- Campus activities change with the academic calendar.
- Exam season changes NPC schedules and behaviours.

## 3. Main Storyline

### 3.1 Premise

The protagonist arrives in Toronto as a first-year university student.

During the first week, they lose their rental deposit to a dishonest sublandlord.

With rent and tuition deadlines approaching, the protagonist desperately needs money.

They meet an unusual graduate student known as The Fixer, who offers small jobs around campus.

At first, the tasks seem harmless:

- Delivering food.
- Recovering misplaced objects.
- Finding missing equipment.
- Helping students with ridiculous problems.

However, some tasks gradually lead the protagonist toward information about a fictional company called Meridian Urban.

The sublandlord is not a separate problem. He is the lowest rung of Meridian Urban’s housing business. The company that took the protagonist’s deposit is the company that wants the creek, which gives the protagonist a personal reason to care about a buried stream. (C2)

### 3.2 The Meridian Urban Conspiracy

Meridian Urban is a fictional real-estate technology company.

It presents itself as a company specializing in smart campuses, sustainable urban development, and digital infrastructure.

Its real objective is to acquire and redevelop land associated with the buried Taddle Creek beneath Philosopher’s Walk.

It also has a housing business that reaches down to student sublets. The sublandlord who takes the protagonist’s deposit is its lowest rung. (C2)

The company uses corporate language to disguise its intentions.

Examples of corporate terminology:

- AI-powered urban optimization.
- Underutilized hydrological assets.
- Digital Heritage Preservation.
- ESG investment opportunities.
- Smart Campus Infrastructure.
- Sustainable Underground Development.

The company should be portrayed as a fictional external organization. The University of Toronto itself should not be the main villain.

### 3.3 Three-Act Structure

**Act I — Welcome Week**

Time: September

The protagonist arrives at UofT, loses their deposit, and begins accepting campus errands.

Main developments:

- Introduction to the protagonist.
- Introduction to The Fixer.
- Recovery of the rental deposit.
- First interactions with campus factions.
- Introduction to the goose territory.
- Introduction to the mission and economy systems.

Welcome Week is the whole scope of the first playable version (see 13.1). (C8)

**Act II — Midterms**

Time: October–November

The protagonist becomes increasingly involved in campus activities and faction rivalries.

Main developments:

- Recovery of the Engineering cannon.
- Hart House social event.
- Underground steam tunnel exploration.
- University College ghost encounters.
- Discovery of Meridian Urban’s activities.
- The Fixer’s ties to Meridian Urban come out. This is no longer staged as a betrayal twist (see 4.2). (C6)

**Act III — Finals**

Time: December

The protagonist discovers the company’s full plan and must decide what to do.

Main developments:

- Finals-week chaos.
- Knox College rooftop sequence.
- Front Campus snowball conflict.
- Final confrontation involving Meridian Urban.
- Broadcast from Soldiers’ Tower.
- Multiple endings.

Where in the three acts the player learns that the sublandlord works for Meridian Urban is open (see Section 19). (C2)

## 4. Main Characters

### 4.1 The Protagonist

A first-year student who has recently arrived in Toronto.

The protagonist is financially struggling, somewhat resourceful, and increasingly involved in campus life.

The protagonist is written as one specific person, not a blank stand-in. The strongest detail in Version 2.0 is the video call from the protagonist’s mother, and it works because it is specific. The rest of the character should be written to that standard. (C7)

Their exact name and background are still to be chosen (see Section 19). Whatever is chosen should be concrete. (C7)

The character may be an international student, but the story should remain understandable to players from different backgrounds.

### 4.2 The Fixer

A graduate student who has been studying for approximately nine years.

He has a permanent-looking desk somewhere high in Robarts Library.

He knows almost everyone and can arrange almost anything.

He gives the protagonist missions and gradually introduces them to the campus underground.

He should be charismatic but not entirely trustworthy.

The loop:

The Fixer’s secret is not a betrayal. A man called The Fixer who turns out to be untrustworthy is a twist the player can guess from his name. His secret is that nine years ago he was the protagonist: a first-year in the same position. The hidden ending reveals it (see 14.3), and a second playthrough puts the player in his seat, handing jobs to a new first-year (see 14.4). (C6)

Possible backstory:

The Fixer has been conducting legitimate campus research for Meridian Urban without understanding the full purpose of the company’s project.

Some of the protagonist’s early errands unintentionally help collect information about campus infrastructure.

Eventually, the Fixer accepts an opportunity from Meridian Urban because of financial pressure and the promise of a stable job.

His choices should have understandable motivations rather than making him a purely evil character.

This backstory is kept from Version 2.0, but it no longer builds to a betrayal twist. Whether the Fixer still takes Meridian Urban’s side in Act II, and whether the loop is literal or figurative, are open (see Section 19). (C6)

### 4.3 Engineering Faction Leader

A student leader associated with the Engineering faction.

He is involved in engineering projects, equipment, campus rivalries, and the Engineering cannon storyline.

### 4.4 The Mason’s Ghost

A ghost associated with University College.

He knows fragments of the campus’s history and provides clues about Taddle Creek.

He is a comedic character rather than a frightening supernatural threat.

### 4.5 Meridian Urban Founder

A wealthy and polished alumnus who presents himself as a supporter of innovation and sustainable campus development.

He speaks almost entirely in corporate language.

### 4.6 The Sublandlord

*New in Version 2.1 (C2).*

The dishonest sublandlord who disappears with the protagonist’s deposit in the first week (see Mission 1 in 13.1).

He is the lowest rung of Meridian Urban’s housing business, and the protagonist’s personal link to the company.

## 5. College and Faculty Faction System — Campus Gangs

### 5.1 Core Concept

Different academic faculties and student communities function as GTA-style factions.

They are not literal criminal gangs.

They represent student cultures, academic identities, territorial influence, rivalries, social networks, and campus resources.

Factions run on two axes. The protagonist’s college is where they belong, and the faculties are where they get skills (see 5.5). (C5)

Each faction should have:

- A recognizable territory.
- A visual identity.
- Distinct NPC behaviours.
- A faction leader or representative.
- Its own mission chains.
- A reputation system.
- Relationships with other factions.
- Special rewards or access.
- Unique student-life jokes.

The player should gradually become involved in the campus faction ecosystem.

### 5.2 Initial Factions

The six faculty factions below are kept from Version 2.0. Their gameplay advantages are the skills side of the two axes. Most of the jokes under “Culture and humour” would fit any university, so each faction needs at least one pain point that only UofT students recognize, such as POSt or ACORN. Those are still to be written. (C5)

**A. Engineering — The Engineers**

Associated locations:

- Myhal Centre.
- Sandford Fleming Building.
- Engineering-related campus areas.

Culture and humour:

- Iron Ring.
- Design projects.
- All-night assignments.
- Engineering students constantly being tired.
- Technical equipment.
- Engineering identity and rivalries.

Possible missions:

- Recover the Engineering cannon.
- Repair a broken campus device.
- Transport engineering equipment.
- Complete an absurd design project.

Gameplay advantages:

- Repair vehicles.
- Build simple tools.
- Interact with mechanical objects.
- Access engineering-related areas.

**B. Computer Science — The Debuggers**

Associated locations:

- Bahen Centre.
- Computer science study areas.

Culture and humour:

- Programming assignments.
- Git merge conflicts.
- Debugging at 3 AM.
- Stack Overflow.
- AI-generated code.
- Internship anxiety.

Possible missions:

- Recover a lost project.
- Fix a fictional campus system.
- Debug an absurd software problem.
- Help a student society with a broken website.

Gameplay advantages:

- Interact with fictional digital systems.
- Access technical information.
- Solve computer-related puzzles.

**C. Commerce — The Consultants**

Associated locations:

- Rotman School of Management.
- Business-related campus areas.

Culture and humour:

- Networking.
- LinkedIn.
- Startup culture.
- Consulting applications.
- PowerPoint presentations.
- Elevator pitches.

Possible missions:

- Attend a networking event.
- Help sell an absurd startup idea.
- Create a ridiculous business pitch.
- Negotiate a deal between student groups.

Gameplay advantages:

- Negotiation options.
- Access to sponsors.
- Better rewards from certain transactions.

**D. Mathematics — The Proofs**

Associated locations:

- Bahen Centre.
- Sidney Smith Hall.
- Mathematics study areas.

Culture and humour:

- Abstract proofs.
- Calculus.
- Impossible-looking exam questions.
- Mathematical arguments.
- Theoretical problems.

Possible missions:

- Solve a campus puzzle.
- Participate in a mathematics competition.
- Prove an unnecessarily obvious statement.
- Calculate an absurdly complicated route.

Gameplay advantages:

- Mathematical puzzles.
- Logic challenges.
- Better performance in calculation-based activities.

**E. Biology and Life Sciences — The Lab Rats**

Associated locations:

- Medical Sciences Building.
- Life science teaching and laboratory areas.

Culture and humour:

- Lab reports.
- Experiments.
- Scientific terminology.
- Lab safety.
- Memorizing biological information.

Possible missions:

- Recover a missing sample.
- Transport laboratory materials.
- Investigate a strange biological observation.
- Resolve a ridiculous laboratory incident.

Gameplay advantages:

- Identify unusual objects.
- Interact with certain laboratory equipment.
- Complete science-based challenges.

**F. Medicine — The Night Shifters**

Associated locations:

- Medical Sciences Building.
- Medical teaching areas.
- Relevant hospital-adjacent locations.

Culture and humour:

- Clinical rotations.
- Medical examinations.
- Sleep deprivation.
- Coffee dependency.
- Medical terminology.

Possible missions:

- Complete a simulated patient assessment.
- Recover a missing teaching model.
- Deliver supplies.
- Complete an absurd overnight assignment.

Gameplay advantages:

- First-aid interactions.
- Medical knowledge challenges.
- Access to certain specialized areas.

### 5.3 Faction Territory

Each faction has areas where its members are more active.

Territory should influence:

- NPC density.
- NPC dialogue.
- Activities.
- Random events.
- Mission availability.
- Player reputation.
- Access to faction-specific content.

Territory does not necessarily mean that other students are forbidden from entering.

Instead, it represents social influence and local student culture.

### 5.4 Reputation and Rivalry

The player gains or loses reputation through actions.

Examples:

- Helping Engineering increases Engineering reputation.
- Completing a CS mission increases CS reputation.
- Supporting one faction during a rivalry event may reduce another faction’s opinion.
- Participating in faction events can unlock new missions.

Faction relationships should be configurable rather than hardcoded into individual missions.

Possible relationship states:

- Friendly.
- Neutral.
- Rival.
- Hostile.

The game should allow the player to maintain relationships with multiple factions.

This section describes the faculty factions. Belonging to a college is separate (see 5.5). (C5)

### 5.5 Colleges — The Second Axis

*New in Version 2.1 (C5).*

Colleges are the second axis of the faction system.

- College decides belonging: where the protagonist is from on campus, and who counts as their own.
- Faculty decides skills: the gameplay advantages listed under each faction in 5.2.

The two axes cross. The protagonist belongs to a college and can build standing with several faculties.

The purpose of this axis is to tie the factions to UofT in particular. Faculties exist at every university, and the college system does not.

University College is already on the map in Version 2.0. Which colleges appear as factions, how many, and how the protagonist ends up in one are open (see Section 19).

## 6. GTA-Style Mission and Navigation System

### 6.1 Core Principle

After completing a mission, the player should not automatically teleport to the next mission.

Instead, the game informs the player where the next mission is located.

The player must travel there independently.

This is a fundamental part of the open-world experience.

Under the semester clock (10.5) this freedom has a price. The player still chooses when to travel and what to do first, but a mission and a lecture can fall in the same time slot, and only one of them can be done. (C1)

### 6.2 Mission Flow

The intended mission loop:

1. Player completes the current mission.
2. Mission rewards are distributed.
3. Story flags and faction reputation are updated.
4. The player receives a phone message, call, or notification.
5. A new mission destination appears on the map.
6. The player chooses when to travel there.
7. The player independently navigates to the destination.
8. Reaching the mission trigger starts the next mission.
9. Dialogue or a cutscene introduces the next objective.

### 6.3 Navigation Features

The system should eventually support:

- Map markers.
- GPS routes.
- Distance to destination.
- Direction indicators.
- Mission trigger zones.
- Optional route guidance.
- Multiple active objectives.
- Optional side activities.

The player should be able to explore, purchase food, interact with NPCs, or complete side activities before starting the next mission.

### 6.4 Mission States

Possible mission states:

- Locked.
- Available.
- Notified.
- Active.
- Completed.
- Failed.
- Abandoned.

The distinction between an available mission and an active mission is important.

A mission may be available and visible on the map without having started.

## 7. Classroom Events System

*Rewritten in Version 2.1 (C4). The event types and example questions are kept from Version 2.0.*

### 7.1 Core Concept

Lectures and classrooms should become interactive gameplay environments.

The player can attend lectures for missions, faction activities, or optional campus experiences.

A lecture is played as a stealth level. The professor’s line of sight works like a guard’s field of view. Outside it, the player gets on with other things:

- Replying to messages.
- Catching up on sleep.
- Passing things to other students.

Inside it, the player has to look like a student who is paying attention.

Classroom events can occur during a lecture, sometimes without warning.

The most important example is random professor cold-calling.

Where the semester clock (10.5) is also in the build, sleeping through part of a lecture is one way to recover sleep, at the risk of being seen.

A full lecture hall follows the crowd rule in 17.5. (C9)

### 7.2 Random Cold-Calling Event

Example:

The player enters a lecture hall.

A professor is explaining a topic.

After some time, the professor randomly selects a student.

The professor says:

“Let’s see… you, in the blue hoodie.”

The player is selected.

The game displays a question and starts a countdown.

The question tests only what the professor said about ten seconds earlier. It does not test real knowledge of the subject. A player who was watching the professor can answer it, and a player who was busy under the desk cannot.

The player must answer before time expires.

Possible outcomes:

- Correct answer.
- Incorrect answer.
- No answer before the timer ends.
- Special dialogue response.

Consequences may include:

- Reputation changes.
- Mission progress.
- Rewards.
- Embarrassing dialogue.
- A follow-up interaction with the professor.

### 7.3 Classroom Event Types

Any question asked in these events follows the ten-second rule of 7.2.

**Random Question**

The professor asks a randomly selected student a question.

The player may be selected.

**Pop Quiz**

A short timed quiz appears unexpectedly.

The player answers multiple questions.

**Attendance Check**

The professor suddenly checks attendance.

The player must complete an attendance interaction.

**Group Discussion**

The player must interact with nearby students and complete a short dialogue challenge.

**Wrong Lecture**

The player enters the wrong lecture hall and discovers that the class is completely unrelated to the expected subject.

The player must decide whether to leave, stay, or attempt to participate.

### 7.4 Question Difficulty

Difficulty comes from attention, not from the subject. A question is hard when the player was not watching the professor ten seconds ago.

The three categories of Version 2.0 now describe the kind of material a lecture contains, not how much the player has to know.

**Easy Questions**

- Basic knowledge.
- General university knowledge.
- Introductory course concepts.

**Faculty-Specific Questions**

- Questions related to the current faculty or subject.
- Moderate difficulty.

**Absurd Questions**

- Intentionally ridiculous questions.
- Primarily designed for comedy.

The system should consider:

- Current course.
- Player’s academic affiliation.
- Mission context.
- Question difficulty.
- Random selection.

The game should not require every player to possess real-world specialist knowledge.

Questions should be solvable through gameplay, multiple-choice answers, hints, or other accessible mechanics. The ten-second rule is the main one: the answer is always something the professor has just said.

### 7.5 Example Questions

These examples are kept from Version 2.0. Under the ten-second rule, each one needs a matching line in the lecture, spoken shortly before the cold-call, that contains its answer. Those lines are still to be written.

**Computer Science**

- What does a recursive function do?
- What happens during a Git merge conflict?

**Engineering**

- What is the purpose of a design project?
- How many hours of sleep does an engineering student need?

**Commerce**

- What is the most important part of networking?
- How do you describe your startup in thirty seconds?

**Mathematics**

- Prove that you have a social life.
- Explain why this equation is somehow worth 40% of your grade.

**Biology**

- Identify the unusual specimen.
- What happens when you forget to label your samples?

**Medicine**

- Identify the correct response to a simulated medical scenario.
- What is the most common symptom of finals week?

## 8. Campus Random Events System

### 8.1 Core Concept

The campus should remain interesting even when the player is not completing a main mission.

Random events should be triggered through exploration, time, location, NPC behaviour, and world conditions.

Some events should be short interactions, while others can become optional side missions.

### 8.2 Example Random Events

**Robarts Seat Wars**

The player finds a library seat occupied by a water bottle, jacket, notebook, and charging cable, but no student.

The player sits down.

The original owner suddenly returns.

The player must decide how to respond.

**The Group Project**

The player joins a group project.

One member disappears.

Another only changes the PowerPoint font.

A third asks what the project is about ten minutes before the deadline.

**Networking Nightmare**

The player attends a career fair.

Company representatives ask repetitive questions:

- Tell me about yourself.
- Tell me about a time you demonstrated leadership.
- Why do you want to work here?
- What makes you different?

The player must complete a timed conversation challenge.

**TTC Experience**

The player is travelling to a mission destination.

A streetcar is delayed.

The announcement says five minutes.

Five minutes later, the announcement still says five minutes.

**The 8:30 AM Lecture**

The player rushes to an early lecture.

After arriving, they discover that the professor cancelled the class through an email sent the previous evening.

**Finals Week**

As the semester approaches its end:

- Libraries become more crowded.
- Students carry more books.
- Coffee shop queues become longer.
- NPCs appear increasingly exhausted.
- Students study while walking.
- Random academic panic events become more frequent.

**The Raccoon Cartel**

Raccoons control certain garbage areas at night.

They steal food items and occasionally interfere with player activities.

**The Goose Tax**

Geese block certain paths.

The player may avoid them, distract them, or accidentally provoke a chase.

## 9. Goose Faction

Geese should function as a special non-human faction.

They have:

- Territories.
- Behaviour patterns.
- A hierarchy.
- A leader.
- Food-related interactions.
- Aggression levels.
- Reactions to player behaviour.

Geese can:

- Block paths.
- Chase players.
- Attack NPCs.
- Interfere with missions.
- Steal food.
- React to seasonal changes.

The goose faction should have its own reputation-like relationship system.

The hidden storyline may reveal that the geese have an unusual connection to the history of Taddle Creek.

## 10. Gameplay Systems

### 10.1 Economy System

The player begins with very little money.

Potential expenses:

- Rent.
- Tuition.
- Food.
- Transportation.
- Coffee.
- Bubble tea.
- Equipment.
- Optional purchases.

Potential income:

- Main missions.
- Side missions.
- Faction rewards.
- Campus jobs.
- Random activities.

The economy should create motivation without requiring excessive grinding.

Money is one of the three resources of the semester clock (see 10.5). (C1)

### 10.2 Campus Attention System

*Rewritten in Version 2.1 (C3).*

A simplified wanted or attention system.

What pursues the protagonist is paperwork. Attention arrives as emails that escalate office by office up to the Dean’s Office, and the top of the ladder is a hearing.

Possible levels:

- Level 0: No attention.
- Levels 1 to 4: Emails of rising seriousness, the last of them from the Dean’s Office.
- Level 5: A hearing.

The six-level ladder is kept from Version 2.0. Which office sends the email at each level is open (see Section 19).

Losing attention:

The player loses attention by blending into a crowd, for example a large lecture in Convocation Hall or the queue at Tim’s.

The system should be comedic and appropriate to a university setting.

Examples kept from Version 2.0:

- Geese accidentally distract campus security.
- Wearing an Engineering jacket makes NPCs assume the player is performing maintenance.
- Joining a student event may reduce attention.

The second and third examples already work as blending in. Whether campus security stays in the world as the people who see and report the player, and whether anyone ever physically chases the player, are open (see Section 19).

### 10.3 Reputation System

Reputation may be tracked independently for:

- Engineering.
- CS.
- Commerce.
- Mathematics.
- Biology.
- Medicine.
- Other future factions.
- Geese.

Reputation influences:

- Mission availability.
- NPC dialogue.
- Access to activities.
- Faction relationships.
- Rewards.
- Certain story outcomes.

The protagonist’s college (see 5.5) is tracked separately, as belonging rather than as a score. (C5)

### 10.4 Campus Activities

Potential activities:

- Attend lectures.
- Complete quizzes.
- Participate in club fairs.
- Study at Robarts.
- Attend Career Fairs.
- Participate in Hart House events.
- Complete small campus jobs.
- Join faction activities.
- Participate in examination-related events.

Under the semester clock (10.5), each activity takes time, so choosing one means giving up another. (C1)

### 10.5 Semester Clock

*New in Version 2.1 (C1).*

The semester is a hard clock, in the manner of the Persona games.

- Each day is divided into time slots.
- The protagonist has three things to keep up: money, GPA and sleep.
- There is only enough time to keep up two of the three.
- Missions and lectures compete for the same time slots, and the conflict is real. Taking a job can mean missing a class.

This is what makes “One semester to survive” a rule of play and not only a tagline.

The intended reading of the three resources, still to be confirmed:

- Money is the economy of 10.1, earned through missions and jobs.
- GPA is held up by going to lectures (Section 7).
- Sleep is what both of the others are paid for with.

The number of time slots in a day, whether free exploration uses time, and what happens when one of the three runs out are open (see Section 19).

## 11. Campus Radio and Phone System

### 11.1 Campus Radio

The campus radio provides world-building and humour.

Possible broadcasts:

- Robarts air-conditioning complaints.
- Missing bicycle announcements.
- Goose safety warnings.
- Professor assignment extensions.
- Meridian Urban promotional messages.
- Campus event announcements.
- Finals-week updates.

Radio content should change according to story progression and world state.

Long audio is the heaviest content in a browser game, so broadcasts are short loops with subtitles (see 17.4). (C9)

### 11.2 Phone System

The protagonist’s phone can provide:

- Mission notifications.
- GPS destinations.
- Messages from The Fixer.
- Faction communications.
- Optional activity invitations.
- Story updates.
- Campus announcements.

The phone should help the player navigate the open world without constantly interrupting gameplay.

## 12. Side Missions

Potential side missions include:

**The Group Project**

The protagonist must complete a group assignment despite uncooperative teammates.

**The Co-op Grind**

The protagonist attends a career fair and tries to secure an internship.

**The Laundry Wars**

A laundry room conflict escalates after someone’s clothes are removed from a washing machine.

**The 8:30 AM Lecture**

The protagonist races across campus to attend a class that may not even be happening.

**Academic Integrity**

The protagonist becomes involved in an absurd academic integrity investigation involving confusing document histories and suspicious Google Docs edits.

**Faculty Rivalries**

The protagonist helps different factions compete in campus events.

**Classroom Challenges**

Optional lecture attendance, pop quizzes, and academic competitions.

## 13. Main Mission Structure

### 13.1 First Playable Milestone

The first playable milestone should contain three main missions.

It covers Welcome Week only, one week of the semester, and adds exactly one signature mechanic: the semester clock (10.5) or the lecture stealth level (Section 7). Which of the two leads is open (see Section 19). Everything else in this document waits. (C8)

Either choice adds content to Welcome Week beyond the three missions. The clock needs lectures and rest to compete with the missions, and the stealth level needs at least one lecture to attend. (C8)

**Mission 1 — Security Deposit**

Premise:

The protagonist discovers that the sublandlord has disappeared with their deposit.

The Fixer offers assistance.

The protagonist must chase the sublandlord’s van using a shared bicycle.

Gameplay:

- Vehicle or bicycle movement.
- Chase mechanics.
- Dialogue.
- Cutscenes.
- Mission triggers.

Route:

A limited section of Spadina Avenue between Harbord Street and College Street.

Story link:

The sublandlord is the lowest rung of Meridian Urban’s housing business (see 3.1 and 4.6). Whether this mission already hints at that is open (see Section 19). (C2)

**Mission 2 — Honk If You’re Lost**

Premise:

The Fixer loses an important item in goose-controlled territory near Front Campus.

The protagonist must retrieve it.

Gameplay:

- NPC detection.
- Basic pathfinding.
- Stealth.
- Goose behaviour.
- Chase sequences.
- Failure and retry.

**Mission 3 — Cold Noodles**

Premise:

The protagonist accepts a timed food delivery.

The food must be collected around Spadina and College and delivered to Bahen Centre.

During the mission, the protagonist receives a video call from their mother.

The call is a mechanic and not only a cutscene. For example, once the call connects, the player has 30 seconds to find a background that looks like they are studying. (C7)

Gameplay:

- GPS navigation.
- Timed objectives.
- Money rewards.
- Campus Attention (see 10.2). (C3)
- Bicycle movement.
- NPC interactions.

Riding too quickly on sidewalks raises Campus Attention. (C3)

### 13.2 Mission Design Framework

Each mission should follow:

1. Setup.
2. Complication.
3. Gameplay challenge.
4. Unexpected twist.
5. Reward.
6. Consequence.
7. Next mission notification.

The player should normally travel to the next mission independently rather than being automatically moved there.

## 14. Endings

### 14.1 The Truth

The protagonist exposes Meridian Urban and helps protect the buried creek.

However, the protagonist still has financial problems.

Possible final notification:

“Your tuition payment is overdue.”

### 14.2 The Deal

The protagonist accepts Meridian Urban’s offer.

The company proceeds with development.

The protagonist receives money and a potential internship opportunity.

The Fixer sends:

“Proud of you. You’re finally becoming employable.”

### 14.3 The Creek Remembers — Hidden Ending

The player collects clues from the Mason’s Ghost and discovers additional information about Taddle Creek.

The hidden ending reveals a deeper campus history.

It also reveals the loop: nine years ago, the Fixer was the protagonist (see 4.2). (C6)

The ghost asks whether the protagonist has graduated.

The protagonist replies that they are still in first year.

The ghost responds:

“Give it nine years.”

That line now carries the reveal. (C6)

### 14.4 Second Playthrough

*New in Version 2.1 (C6).*

After the hidden ending, a second playthrough swaps the roles. The player is now the one handing jobs to a new first-year.

This is late work (P3 in Section 18), and its scope is open (see Section 19).

## 15. Open-World Design

### 15.1 NPC Behaviour

NPCs should have simple but believable routines.

Examples:

- Students travel between buildings.
- Some NPCs attend lectures.
- Some study at libraries.
- Some gather around faction territories.
- Some participate in campus events.
- Some react to the player’s reputation.
- Some react to random world events.

Only NPCs near the player are simulated, and the number of animated characters on screen is capped (see 17.5). (C9)

### 15.2 Mission Independence

The world should remain explorable between missions.

The player should not be forced to start the next mission immediately.

Optional activities should be available without interrupting the main storyline.

Under the semester clock (10.5) the player is still never forced into the next mission. What changes is that the semester ends, so not everything can be done. (C1)

### 15.3 World Streaming and Performance

The game should load nearby buildings and gameplay objects rather than keeping the entire campus fully active.

Potential techniques:

- Nearby-block loading.
- Unloading distant buildings.
- NPC activation radius.
- Reduced simulation for distant NPCs.
- Level of Detail.
- Object pooling.
- Efficient collision handling.
- Mission-critical object persistence.

World streaming should be designed around the actual project architecture and performance requirements.

Section 17 turns these techniques into rules for a Three.js game in the browser. (C9)

## 16. Technical Architecture Recommendations

The following are architectural recommendations, not confirmed existing implementations.

Potential independent systems:

- Mission System.
- Navigation System.
- Dialogue System.
- Story Flag System.
- Faction System.
- Reputation System.
- Classroom Event System.
- Random Event System.
- Economy System.
- Campus Attention System.
- NPC Behaviour System.
- World Event System.
- World Streaming System.

Thirteen systems are too many to build at once for one person or a small team. The first playable version builds only the systems that the three Welcome Week missions and the one signature mechanic need (see 13.1 and Section 18). The rest stay on this list as later work. (C8)

### 16.1 Separation of Responsibilities

The Mission System should coordinate gameplay rather than directly implementing every gameplay feature.

For example:

A lecture mission may request a Classroom Event.

The Classroom Event System handles:

- Selecting the event.
- Selecting a question.
- Displaying answer options.
- Managing the timer.
- Determining the result.

The Mission System receives the result and updates mission progress.

Similarly, a faction mission should interact with the Faction System rather than directly modifying unrelated NPCs.

### 16.2 Data-Driven Design

Where practical, missions, questions, factions, dialogue, and random events should be defined through structured data.

This makes it easier to add new content without rewriting the underlying systems.

Do not introduce unnecessary abstractions or overengineering.

Architecture should follow the actual needs of the project.

## 17. Platform Constraints — Browser, Performance and Free Deployment

*New in Version 2.1 (C9).*

### 17.1 The Three Hard Constraints

Everything in the game has to be possible in a web browser, has to run smoothly, and has to leave the game deployable for free later.

Every feature in this document, and every later design change, is held to these three.

All eight design changes in Version 2.1 pass. Each can be built in the browser, and none needs a server.

### 17.2 Engine and Build

- The game is built with Three.js.
- Vite builds it into static files.
- The static files are pushed directly to GitHub Pages or Cloudflare Pages.

### 17.3 Pure Static Site

- No backend, no database and no paid API.
- Saves are stored locally in the browser.
- Online multiplayer, cloud saves and AI dialogue would each break the free constraint, so none of them is in the design.

### 17.4 Hosting, Size and Loading

Free hosting limits:

| Host | Limits |
| --- | --- |
| GitHub Pages | A published site can be up to 1 GB. There is a soft bandwidth limit of 100 GB a month. |
| Cloudflare Pages, Free plan | A site can hold up to 20,000 files. A single file can be at most 25 MiB. |

These are the limits in GitHub’s and Cloudflare’s own documentation as of December 2026. They can change, so they should be checked again before launch. GitHub’s documentation also says Pages is not allowed as free hosting for running an online business, which matters only if the game is ever sold.

Loading rules:

- The campus is split into blocks. Each block is a small package that loads when the player reaches it.
- At the start, only the first block is downloaded.
- Long radio audio is the largest single cost in file size. Campus Radio (11.1) uses short loops with subtitles.

### 17.5 Rendering Rules

- Art style: low-poly.
- Repeated objects: trees, students, geese and similar objects use instanced rendering.
- Simulation: only NPCs near the player are simulated.
- Animated characters: each character with skeletal animation is its own draw call. Animated characters on screen are capped at 30 to 50, and characters further away are replaced with non-animated instances. The figure of 30 to 50 is an estimate. It has to be measured on the development machine before anything is planned around it.
- Static scene: building geometry is merged and shares materials. Trees and street lamps use InstancedMesh. Draw calls stay within a few hundred a frame.
- Assets: models are GLB files compressed with Draco or Meshopt. Textures are KTX2.
- Memory: when a block is unloaded, its resources are disposed of by hand. Otherwise video memory keeps growing.
- Frame cost: the pixel ratio is capped at 2, and only one main light casts shadows.
- Fog: fog hides loading in the distance. Toronto’s fog and snow (2.2) are the in-world reason.
- Lecture crowds: the large lecture crowd in Convocation Hall (10.2) is made of seated, non-moving instances. Only the few people next to the player are animated.

### 17.6 Camera

A top-down or angled camera is the single cheapest performance decision. The view distance is shorter and the models can be coarser.

The camera is open (see Section 19), because it has to be weighed against the camera the game has now.

### 17.7 Scope and Performance

The real performance risk is the full open world of Version 2.0 with large numbers of NPCs on schedules. It is not the eight design changes.

Cutting the first playable version to Welcome Week (13.1) is therefore a performance requirement as well as a workload decision.

## 18. Development Priorities

**P0 — First Playable Experience**

Scope: Welcome Week only, three missions, one signature mechanic. (C8)

Essential:

- Player movement.
- Basic bicycle movement.
- Mission activation and completion.
- Player-driven mission navigation.
- Mission destinations and triggers.
- Basic dialogue.
- Basic NPC interactions.
- Basic economy.
- First three missions.
- Basic map and GPS functionality.
- One signature mechanic: the semester clock (10.5) or the lecture stealth level (Section 7). (C8)
- The platform rules of Section 17: static build, block loading and the rendering rules. (C9)

**P1 — Campus Identity**

- The signature mechanic that was not chosen for P0. (C8)
- Faculty faction foundations.
- The college axis (5.5). (C5)
- Basic faction reputation.
- Basic faction NPCs.
- Classroom interaction.
- Random cold-calling.
- Basic quiz system.
- Campus random events.
- Phone notifications.
- Campus Attention as bureaucratic escalation (10.2). (C3)

If the lecture stealth level is the P0 mechanic, classroom interaction and random cold-calling move up to P0 with it. (C8)

**P2 — Dynamic Campus**

- More complete faction relationships.
- Territory influence.
- Faction mission chains.
- Expanded classroom events.
- More student-life activities.
- Campus Radio.
- Goose faction improvements.
- Seasonal world changes.

**P3 — Full Story and Polish**

- Act II.
- Act III.
- Meridian Urban storyline.
- Underground exploration.
- Hidden ending.
- Second playthrough (14.4). (C6)
- Advanced NPC behaviour.
- Additional random encounters.
- Performance optimization beyond the rules of Section 17. (C9)

Where the new items sit in P1 and P3 is a first placement and is as provisional as the rest.

These priorities are provisional. The actual implementation order must be determined after auditing the existing codebase.

## 19. Outstanding Design Decisions

The following decisions remain open.

Carried over from Version 2.0:

1. The protagonist’s exact background and identity. C7 asks for a specific person, and who that person is has not been chosen.
2. The exact number of factions at launch.
3. Whether Mathematics, CS, Biology, and Medicine should each have independent factions from the beginning.
4. The exact size and boundaries of faction territories.
5. How faction reputation affects gameplay.
6. Whether the player can formally join factions or only build relationships. Under C5 the protagonist belongs to a college, and whether a faculty can also be joined is still open.
7. The number of classroom questions. Under C4 their difficulty comes from attention, and each question needs a matching lecture line.
8. Whether classroom events are fully random or partly scheduled.
9. How often random campus events should occur.
10. The detailed mission structure for Act II and Act III.
11. The exact dependencies between story flags and endings.
12. The final balance between realistic campus geography and gameplay convenience.

New in Version 2.1:

13. Which signature mechanic leads the first playable version: the semester clock (10.5) or the lecture stealth level (Section 7).
14. The camera: top-down or angled (17.6), weighed against the camera the game has now.
15. The semester clock: how many time slots a day has, whether free exploration uses time, and what happens when money, GPA or sleep runs out.
16. Campus Attention: which office sends the email at each level, whether campus security stays in the world, and whether there is ever a physical chase.
17. Colleges: which colleges appear, how many, and how the protagonist ends up in one.
18. The Fixer: whether the loop is literal or figurative, and whether he still takes Meridian Urban’s side in Act II.
19. Where in the story the player learns that the sublandlord works for Meridian Urban.
20. The scope of the second playthrough.
21. What smooth means in numbers: the target frame rate and the weakest device the game should run well on. The cap of 30 to 50 animated characters is measured against that.

These should be resolved gradually rather than delaying the first playable milestone. Decisions 13 and 14 are the exception, because both shape the first playable version.

## 20. Creative Vision

GTA: UofT should feel like a university campus transformed into a small open-world society.

The player is not simply completing missions.

They are navigating:

- Academic pressure.
- Financial problems.
- Student rivalries.
- Campus politics.
- Random classroom embarrassment.
- University bureaucracy.
- Toronto transportation.
- Student culture.
- An increasingly ridiculous corporate conspiracy.

The main story gives the player a reason to explore.

The factions give the campus identity.

The random events make the world feel alive.

The mission navigation gives the player freedom.

The student-life humour makes the experience recognizable.

Tagline:

“Four years to graduate. One semester to survive.”

Core design principle:

The main missions tell the story, but the open world creates the player’s own university experience.
