import type { ChapterSection, ChapterStatus, TiptapNode } from '../types';
import { doc, h1, h2, p, pb, quote } from './bookBuilder';

export interface SeedChapterDef {
  id: string;
  label: string;
  title: string;
  section: ChapterSection;
  status: ChapterStatus;
  content: TiptapNode;
}

export const AI_BOOK_PART_1: SeedChapterDef[] = [
  {
    id: 'ai_front',
    label: 'Front Matter',
    title: 'Title & Epigraph',
    section: 'front',
    status: 'final',
    content: doc([
      h1('Outthinking the Machine', 'center'),
      p('*How to Survive the AI Apocalypse and Use It to Stay Ahead*', 'center'),
      p('A Field Guide for People Who Want to Keep Thinking Clearly', 'center'),
      p('**QuillPage Press**', 'center'),
      p('*Third Edition*', 'center'),
      pb(),
      h2('Epigraph'),
      quote(
        'No man ever steps in the same river twice for it is not the same river and he is not the same man.',
        'Heraclitus'
      ),
      p(
        'Every generation tends to mistake its newest disruption for the end of everything familiar. When the printing press spread across Europe the scribes who had given their lives to careful ink and parchment felt as though the ground beneath their trade had turned to water. Electricity worried the lamplighters who walked evening avenues carrying long brass poles. The industrial loom broke guilds that had protected whole families for centuries. Yet none of those storms destroyed the human spirit and most of them swept away only the comfortable habits that people had confused with permanence.'
      ),
      p(
        'This book is written for anyone looking out at an accelerating world and wondering quietly what to do next. There is no false reassurance here and there is no shrill panic either because neither one helps a person make a steady decision on a Monday morning.'
      ),
    ]),
  },
  {
    id: 'ai_prologue',
    label: 'Prologue',
    title: 'The Quiet Apocalypse',
    section: 'body',
    status: 'final',
    content: doc([
      p(
        'Most people picture an apocalypse as fire falling out of the sky or sirens echoing through empty streets while metal machines stride past darkened windows. Real change rarely arrives with that much theater. The shift brought by artificial intelligence happens on an ordinary Tuesday morning inside a bright office when a piece of work that once kept three experienced people occupied for four days suddenly takes one curious person fourteen minutes.'
      ),
      p(
        'Nobody calls an emergency meeting when that afternoon goes by and the coffee stays warm while everyone keeps talking politely about upcoming deadlines. Underneath that calm surface the economic gravity of human effort shifts by a few quiet inches every single month. Skills that once paid reliably begin to feel lighter and flatter while credentials that promised decades of shelter start to creak under the weight of newer expectations. Out of that slow rearrangement two very different postures begin to appear among the people sitting side by side at the same long table.'
      ),
      quote(
        'The secret of change is to focus all of your energy not on fighting the old but on building the new.',
        'Attributed to Dan Millman'
      ),
      p(
        'Many people wait patiently for somebody senior to hand down new rules and they hope the pace eventually cools back to what they remember from five years ago. Some dismiss every new tool as a clumsy fad while others grow resentful toward it and double down on doing the exact routine work that software improves upon fastest. A smaller and calmer group takes a different road entirely. They are seldom the loudest voices online and rarely research scientists yet they share a practical understanding that when finished answers become cheap and abundant the value of *knowing which question actually matters* climbs higher than it has ever been.'
      ),
      p(
        'Think of two analysts working on opposite sides of the same glass hallway. Both are bright and hardworking and proud of the discipline they learned in school. When a messy market shift lands on their desks at nine o’clock the first analyst opens twelve browser tabs and gathers figures by hand into a familiar template before spending six long hours polishing careful slides. He heads home drained and satisfied because he put in an honest day of visible labor.'
      ),
      p(
        'The second analyst sits still for fifteen minutes before touching her laptop and writes three tentative hypotheses on plain paper with a pen. Only afterward does she turn to software to compare public filings and sift through dozens of customer notes so she can spot contradictions that would have taken her days to notice alone. By late morning she walks downstairs to speak directly with two customers and test what no spreadsheet can show. Before dinner she sends over a clear two-page letter ending with one thoughtful recommendation. When the firm tightens its budget a year later nobody speaks about an apocalypse because they simply place her in charge of the group and wonder why her neighbor fell behind while working even longer hours.'
      ),
      quote(
        'You have power over your mind not outside events. Realize this and you will find strength.',
        'Marcus Aurelius, Meditations'
      ),
      p(
        'In the chapters that follow we are going to walk patiently through what is genuinely changing and what remains deeply human even when software grows astonishingly fast. You will see how to keep your own mind sharp instead of letting fluent tools soften it and how to shape a working life anchored in real trust and accountability rather than brittle busywork. The people who come through this era standing upright will seldom be the quickest typists or the smoothest talkers. They will be the ones who stayed calm and honest and decisive while carrying far more leverage than any ordinary worker has held before.'
      ),
    ]),
  },
  {
    id: 'ai_ch1',
    label: 'Chapter 1',
    title: 'Anatomy of the Storm',
    section: 'body',
    status: 'final',
    content: doc([
      p(
        'Before a builder starts hammering boards together it helps to pay attention to which way the wind actually blows. For most of the past century automation moved steadily upward from physical labor so tractors replaced scythes and heavy cranes spared human backs while assembly arms took over repetitive turns of the wrist. During all those decades society offered office workers a reassuring unspoken promise that any career requiring a degree and a quiet chair in front of a screen would remain sheltered from the storm.'
      ),
      p(
        'That old truce no longer holds because modern artificial intelligence begins inside language and pattern and code rather than heavy machinery. It reads across entire shelves of documents before a meeting finishes and drafts fluent prose without growing tired or irritable or defensive. Once you sit with that simple fact for a minute the novelty of this moment becomes much easier to recognize without having to exaggerate it.'
      ),
      quote(
        'We suffer more often in imagination than in reality.',
        'Seneca, Letters from a Stoic'
      ),
      h2('How Ordinary Work Thins Out'),
      p(
        'What loses value first is rarely breathtaking brilliance and almost always competent average effort. For decades large parts of the economy paid comfortable livings for predictable emails and tidy presentations and routine boilerplate code and careful translations of familiar material. A piece of software does not need human consciousness to unsettle millions of desks because it only needs to produce an acceptable starting draft at nearly zero cost. Once a workable first draft becomes free every organization quietly stops paying generous wages simply to produce first drafts.'
      ),
      p(
        'Displacement usually arrives in slow waves instead of a single crash. First companies stop replacing people who leave because one experienced worker equipped with reliable tools can easily shoulder tasks once divided among three newcomers. Next the repeatable routines around intake review and testing and translation settle into quiet continuous pipelines that run throughout the night. Eventually falling costs open up small independent studios and niche ventures that would never have made financial sense ten years ago. People who ignore the movement often feel squeezed during that very first wave while people who learn to adapt early discover fresh room to build inside the third.'
      ),
      h2('Why Job Titles Mislead Us'),
      p(
        'Conversations online love asking whether doctors or lawyers or programmers or designers will soon disappear. Those questions miss how actual work operates because technology almost always unbundles a profession into separate tasks rather than erasing the whole title overnight. A software engineer who spends half the week typing standard helper functions sees that slice shrink rapidly while the harder duties of untangling contradictory business rules and guarding security boundaries and taking personal responsibility when an outage strikes remain firmly human. A designer who rearranges safe templates feels immediate pressure while a designer who understands how spaces make real people feel suddenly directs an endless workshop of instant studies.'
      ),
      p(
        'An honest way to see where you stand takes nothing more than a blank sheet of paper and an evening hour. Look back over everything that filled your last five working days and ask which tasks followed clean predictable rules that software can already imitate. Look next at the tasks that still demand your taste and judgment even though quick drafts could speed them along considerably. Finally pay close attention to the moments that rely on your physical presence or earned trust or willingness to answer personally when something goes wrong. Moving forward steadily means letting go of the first group with grace and getting much better at the second while expanding the third wherever you can.'
      ),
      h2('What Older Shifts Can Teach Us'),
      p(
        'When Johannes Gutenberg refined movable type in the fifteenth century the monastery copying rooms looked almost eternal. Writing out a single complete Bible by hand required roughly a year of patient labor under quiet candlelight. Within half a century printed volumes moved freely across borders and the scribes who defined their livelihood purely by steady handwriting slowly faded away. Yet the thinkers who turned toward editing and commentary and translation and honest inquiry helped shape an entire cultural awakening. Electronic spreadsheets startled bookkeepers in much the same way centuries later by hollowing out routine column copying while elevating strategic advisors who could explain what the figures actually meant for real families and firms.'
      ),
      p(
        'What feels sharper about this present decade is simply how quickly everything compresses. Older transitions stretched gently across lifetimes so a parent could retire peacefully before a child had to learn a completely new craft. Now a habit that looks solid at the start of a year can feel dated before winter returns. Even so rushing anxiously after every new software announcement burns away the very patience required to master a couple of sturdy tools deeply.'
      ),
      quote(
        'First say to yourself what you would be and then do what you have to do.',
        'Epictetus, Discourses'
      ),
      p(
        'Early painters laughed at the first blurry photographs and called them lifeless curiosities. They were entirely accurate about the early flaws and completely mistaken about where the road led because cameras ended literal portrait copying as a default living while freeing bold artists to invent Impressionism and modern cinema. The changing weather rarely waits for our permission so the wisest move is still adjusting the sails early and calmly.'
      ),
    ]),
  },
  {
    id: 'ai_ch2',
    label: 'Chapter 2',
    title: 'What Machines Cannot Steal',
    section: 'body',
    status: 'final',
    content: doc([
      p(
        'If you want to remain steady through a decade of rapid invention it pays to stop memorizing fragile software tricks that expire every few months and anchor yourself instead in deeper human strengths. Those strengths grow out of living inside a physical body and facing real consequences rather than merely processing symbols at extraordinary speed.'
      ),
      quote(
        'Knowing others is intelligence knowing yourself is true wisdom.',
        'Lao Tzu, Tao Te Ching'
      ),
      p(
        'The quietest and sturdiest of those strengths is accountability backed by real skin in the game. A fluent program can draft a surgical consent explanation or a legal argument or a turnaround budget inside ten seconds yet it cannot stand before a worried family or risk losing a hard-won license or put its own savings behind a difficult bet. People do not pay solely for clean information because they pay for trust anchored to someone who answers honestly when plans fall apart at midnight. Nobody wishes to plead with a server rack during a crisis when they can speak to a thoughtful human being willing to own the outcome.'
      ),
      p(
        'Taste and editorial discernment grow right beside accountability because abundant output quickly turns into noise without someone who knows what deserves to stay. Software can place forty outlines or twenty design directions on your desk before a kettle finishes boiling. Taste is not pretentiousness and it is not memorized snobbery either because it forms slowly through reading good books and observing honest failures and noticing what moves ordinary hearts. The person who gently sets aside nineteen flashy options and chooses the single quiet piece that tells the truth makes infinite raw material genuinely valuable.'
      ),
      p(
        'Another enduring advantage comes from lived context gathered outside the screen. Models absorb vast archives of what humanity has already written down and photographed yet the most surprising problems happen in the unwritten present. Think of the candid remark whispered in a hallway after a tense meeting or the subtle bottleneck visible only when you actually walk across a warehouse floor. Getting out into the world and listening closely to real people yields fresh observations that no automated scraper can read before they happen.'
      ),
      quote(
        'Attention is the rarest and purest form of generosity.',
        'Simone Weil, Gravity and Grace'
      ),
      p(
        'Real human presence carries a warmth that smooth text can only imitate from a distance. Thousands of years of living together trained our eyes to notice slight shifts in posture and gentle patience in a voice and quiet honesty during an awkward silence. In a world overflowing with frictionless generated polish an unmistakable human moment grows rarer and therefore more meaningful. Software can imitate polite phrasing endlessly yet only a real neighbor can sit beside someone in grief or calm an angry room with humble grace.'
      ),
      h2('Skill and Practical Wisdom'),
      p(
        'Greek philosophy gave us a helpful contrast between technical craft and lived wisdom. Technical craft covers everything repeatable that follows known rules and clear blueprints and it is precisely where modern machines perform astonishingly well. Practical wisdom lives one floor higher because it is the steady sense of what fits a particular moment and what honors the human beings caught inside a complicated decision. Knowing when to keep quiet instead of winning an argument and recognizing when a profitable shortcut sits beneath your own conscience cannot be reduced to a neat optimization formula.'
      ),
      p(
        'Picture a residential architect whose clients can suddenly generate dozens of bright exterior renderings with a single typed sentence. If she had sold only glossy pictures her studio would struggle overnight. Instead she walks onto an empty piece of land at sunrise to watch how winter light clears the neighboring pines and listens closely when a couple mentions quietly that an aging parent will soon need flat hallways without stairs. She welcomes software happily when it lets her test ten daylight studies in half an hour and then guides the family patiently through materials and building rules and budget fears. Her clients never hire her merely for images because they hire her for grounded human judgment.'
      ),
      quote(
        'The soul becomes dyed with the color of its thoughts.',
        'Marcus Aurelius, Meditations'
      ),
      p(
        'Every week you practice owning your promises and sharpening your eye and walking out into the physical world you push yourself further away from commodity labor. Gradually the very machines that worried you stop feeling like competitors and start acting like quiet leverage behind your own character.'
      ),
    ]),
  },
  {
    id: 'ai_ch3',
    label: 'Chapter 3',
    title: 'Becoming a Centaur Not a Victim',
    section: 'body',
    status: 'final',
    content: doc([
      p(
        'After Garry Kasparov lost his celebrated match to Deep Blue in 1997 he chose curiosity over bitterness and began organizing freestyle chess tournaments where grandmasters and machines and mixed teams competed side by side. The surprise champions were neither the strongest human players nor the fastest computers but a pair of amateur players running modest laptops who had worked out a cleaner rhythm of collaboration. They handed raw tactical calculation to the machines while reserving broader strategic direction firmly for themselves.'
      ),
      quote(
        'It is not the strongest of the species that survives nor the most intelligent but the one most responsive to change.',
        'Leon C. Megginson'
      ),
      p(
        'That lesson stays extraordinarily sharp today because careless reliance on smart software can actually weaken an intelligent mind. There is a quiet gap between using a tool as a lever and leaning on it as a crutch. When someone pastes a vague request into a chat window and accepts the first smooth reply without questioning its logic or checking its claims they slowly trade away their own judgment. After several months of skipping mental effort their natural reasoning muscles feel softer and their finished work starts sounding identical to everyone else relying on the same default phrasing.'
      ),
      p(
        'A stronger rhythm begins by thinking unassisted before you summon any help at all. Give yourself ten unhurried minutes with blank paper or a quiet screen to sketch your own honest hypothesis and outline in your own plain voice. Protecting that first pass preserves your originality. Only after your own spine exists on the page should you invite software in to widen the picture by challenging blind spots and offering contrasting perspectives and accelerating the tedious scaffolding around your core thought.'
      ),
      h2('Guarding Against Smoothness'),
      p(
        'One subtle hazard of writing alongside fluent machines is how easily tidy prose can lull your inner critic to sleep. When a paragraph looks balanced and evenly paced our eyes glide past it comfortably without stopping to ask whether the underlying thought holds any real weight. Whenever a draft feels strangely effortless pause and ask yourself whether a careful skeptical reader would underline that sentence or drift right past it without remembering a word. If it feels hollow strip out decorative filler and anchor the point in something specific you actually saw or learned.'
      ),
      p(
        'It helps to imagine your assistant as a remarkably energetic junior colleague who arrived from another city yesterday morning. That colleague has read huge libraries and never complains about late revisions yet knows almost nothing about your unspoken history or your real promises to the people waiting on your work. You would gladly trust such a colleague with transcripts and rough scaffolding and comparison tables while still reviewing every final commitment yourself before signing your name to an apology or a bold wager or a delicate piece of guidance.'
      ),
      quote(
        'We are what we repeatedly do. Excellence then is not an act but a habit.',
        'Will Durant, summarizing Aristotle'
      ),
      p(
        'Above all keep some protected part of your week strictly reserved for unassisted craft. Strength grows inside muscles precisely because iron resists the hand and clear thinking grows inside a mind because wrestling with awkward sentences reveals fuzzy reasoning. Keep writing private notes by hand and reading demanding books without rushing toward instant summaries and solving small puzzles alone whenever you have the chance. That quiet strength keeps you sharp enough to recognize genuine insight and spot smooth nonsense almost instantly.'
      ),
    ]),
  },
  {
    id: 'ai_ch4',
    label: 'Chapter 4',
    title: 'The Art of Asking Good Questions',
    section: 'body',
    status: 'final',
    content: doc([
      p(
        'For centuries formal schooling treated memorized answers like rare treasures locked behind thick library doors. Students who could recall dates and formulas reliably earned dependable rewards across an entire lifetime. Today finished answers flow out as easily as water from a kitchen tap so what remains genuinely scarce is the steady mind able to frame a question nobody else bothered to examine closely.'
      ),
      quote(
        'Judge a man by his questions rather than by his answers.',
        'Voltaire'
      ),
      p(
        'Whenever someone complains that software yields bland lifeless writing it usually helps to read the sentence they typed into it first. Asking broadly for an essay on leadership invites the mathematical average of thousands of forgotten internet posts filled with predictable slogans and hollow cheer. Speaking well to software has nothing to do with secret spells or jargon because it is simply clear management expressed in ordinary words. Compare a careless request to make a draft better against a calm briefing explaining that the reader is a tired clinic director with three minutes before seeing another patient and asking to foreground one verified metric while removing every cliché under two hundred words. One produces fog while the other produces clarity.'
      ),
      h2('Turning the Interrogation Around'),
      p(
        'One of the simplest ways to think deeper alongside a machine is to reverse who holds the microphone. Rather than demanding an immediate finished plan ask it to interview you first with the five hardest questions that could expose weak joints inside your thinking. The moment you welcome honest pushback fuzzy ambitions sharpen into concrete promises and comfortable assumptions walk straight out into the sunlight where you can inspect them fairly.'
      ),
      p(
        'The same habit pays off whenever you prepare to spend months on an ambitious project or career turn. Share your tentative draft and invite the strongest skeptical objections a fair board member would raise before approving it. Ask which silent belief collapses first if demand slows down unexpectedly and then ask how to make the plan sturdier without piling on unnecessary complexity. Approached with humility a tool stops flattering your habits and turns into a patient sparring partner.'
      ),
      quote(
        'The unexamined life is not worth living.',
        'Socrates, in Plato’s Apology'
      ),
      p(
        'Keep a small private collection of honest questions that cut neatly through confusion across different seasons of life. When work stalls ask what single bottleneck would loosen everything else downstream if cleared calmly away. Ask what a thoughtful hungry rival would build to beat your current approach inside two months and ask which belief you defend mainly because letting go feels uncomfortable to your pride. None of those questions ask you to write code because every single one asks only that you remain awake inside your own days.'
      ),
      p(
        'Notice too that your finest questions rarely arrive while staring tense and restless at a blinking cursor. They tend to drift in quietly during a walk without headphones or over a warm mug before the household wakes up. Give your mind real silence before inviting any machine into the room because silence clears the lens and a clear lens turns raw speed into lasting insight.'
      ),
    ]),
  },
  {
    id: 'ai_ch5',
    label: 'Chapter 5',
    title: 'Learning Faster Without Losing Depth',
    section: 'body',
    status: 'final',
    content: doc([
      p(
        'The useful life of a narrow technical recipe grows shorter every year and the old comfortable dream of mastering one fixed manual at twenty and coasting smoothly until retirement has quietly passed away. Yet what takes its place carries remarkable promise because any curious person with patience now enjoys access to an untiring tutor capable of adapting explanations in physics and history and economics and programming to match the exact shape of their current curiosity.'
      ),
      quote(
        'Live as if you were to die tomorrow. Learn as if you were to live forever.',
        'Attributed to Mahatma Gandhi'
      ),
      p(
        'Access alone never teaches anyone though and every era invents smoother illusions of progress. Years ago people collected stacks of unread books and coated whole pages with yellow highlighter thinking that colored ink equaled mastery. Today people save tidy folders full of generated summaries without ever wrestling with a real problem themselves. Real learning always leaves an honest mark behind such as a working small project or a changed opinion or a plain explanation you can offer a friend without glancing at notes.'
      ),
      h2('Building Across Intersecting Skills'),
      p(
        'When stepping into unfamiliar ground begin by mapping the handful of enduring principles that hold the whole field together instead of drowning immediately in trivia. Build something small and slightly intimidating on your very first afternoon and struggle genuinely before asking for clues. Explain what you think you understand back aloud in plain sentences so every hidden leap or fuzzy phrase reveals itself clearly while you still have the humility to fix it.'
      ),
      p(
        'Consider also how fragile extreme specialization can grow when a person masters only one narrow cog inside a vast machine. Equally exposed is the shallow sampler who touches every topic lightly without ever going deep enough to earn trust. The sturdier pattern blends genuine competence across two or three complementary pillars joined together by lively curiosity across adjacent fields. A nurse who understands workflow design and clean numbers becomes far more valuable than either skill alone. A builder who pairs careful software craft with clear writing and sound business sense occupies a rare intersection that automated systems struggle deeply to imitate.'
      ),
      quote(
        'An investment in knowledge pays the best interest.',
        'Benjamin Franklin'
      ),
      p(
        'Over a single year try recording one durable mental model each week written cleanly in your own plain language. By next winter you hold fifty solid lenses covering ideas like opportunity cost and feedback loops and margin of safety and second-order consequences. When turbulence catches everyone else staring helplessly at an outdated rulebook you can calmly read the physics of the new room and figure out where to lay the first plank.'
      ),
      p(
        'Setting down old badges of pride often hurts more than picking up a fresh skill. Watching a newcomer assemble in an afternoon something that once took you years of slow repetition can sting deeply yet letting that sting turn into bitterness wastes precious seasons. Allow yourself to feel like an honest beginner twice every decade because beginners travel light and notice open doors that pride marches straight past.'
      ),
    ]),
  },
];
