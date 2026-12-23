import Dexie, { type Table } from 'dexie';
import { DEFAULT_SETTINGS } from './constants';
import {
  AI_APOCALYPSE_BOOK_ID,
  AI_BOOK_EDITION_SUBTITLE,
  buildAiApocalypseBookData,
} from './data/aiApocalypseBook';
import type {
  Book,
  BookNote,
  Chapter,
  ChapterComment,
  DailyProgress,
  Snapshot,
  TiptapNode,
} from './types';
import { countTextMetrics, todayKey } from './utils/wordCount';

class QuillPageDatabase extends Dexie {
  books!: Table<Book, string>;
  chapters!: Table<Chapter, string>;
  snapshots!: Table<Snapshot, string>;
  notes!: Table<BookNote, string>;
  comments!: Table<ChapterComment, string>;
  progress!: Table<DailyProgress, string>;

  constructor() {
    super('QuillPageDB');
    this.version(1).stores({
      books: 'id, updatedAt',
      chapters: 'id, bookId, order, updatedAt',
      snapshots: 'id, bookId, chapterId, createdAt',
      notes: 'id, bookId, category, updatedAt',
      comments: 'id, bookId, chapterId, createdAt',
      progress: 'date',
    });
  }
}

export const db = new QuillPageDatabase();

export function makeId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function p(children: TiptapNode[]): TiptapNode {
  return { type: 'paragraph', content: children };
}

function t(text: string, marks?: Array<{ type: string; attrs?: Record<string, unknown> }>): TiptapNode {
  return marks && marks.length > 0 ? { type: 'text', text, marks } : { type: 'text', text };
}

function buildSeedData() {
  const now = Date.now();
  const bookId = 'book_glass_harbor';

  const book: Book = {
    id: bookId,
    title: 'The Glass Harbor',
    subtitle: 'A Novel of Lighthouses, Salt & Quiet Secrets',
    author: 'E. R. Vance',
    createdAt: now - 86400000 * 12,
    updatedAt: now,
    settings: { ...DEFAULT_SETTINGS },
  };

  const frontContent: TiptapNode = {
    type: 'doc',
    content: [
      {
        type: 'heading',
        attrs: { level: 1, textAlign: 'center' },
        content: [t('The Glass Harbor')],
      },
      {
        type: 'paragraph',
        attrs: { textAlign: 'center' },
        content: [t('A Novel of Lighthouses, Salt & Quiet Secrets', [{ type: 'italic' }])],
      },
      {
        type: 'paragraph',
        attrs: { textAlign: 'center' },
        content: [t('E. R. Vance', [{ type: 'bold' }])],
      },
      { type: 'sceneBreak' },
      {
        type: 'paragraph',
        attrs: { textAlign: 'center' },
        content: [
          t('For every writer who stays up past midnight chasing one true sentence.', [
            { type: 'italic' },
          ]),
        ],
      },
    ],
  };

  const ch1Content: TiptapNode = {
    type: 'doc',
    content: [
      p([
        t(
          'The wind off the bay carried the sharp tang of brine and rusted iron, a familiar breath that had settled into the joints of the harbor for generations. Elias leaned against the weathered balustrade of the watchtower, gazing out across the gray expanse where the breakers broke against the shoals. It was the '
        ),
        t('third night', [{ type: 'bold' }]),
        t(
          ' the beacon had stayed dark. Below, the fishing dories remained moored, knocking listlessly against the timber piers like nervous horses in an open stable.'
        ),
      ]),
      p([
        t('In the town, they called this season the '),
        t('ebb of mirrors', [{ type: 'italic' }]),
        t(
          ', when the water pulled back so far the seabed lay exposed in rib-like ridges of salt and weed. No one ventured into the shallows after sunset, least of all toward the glassworks at the point. Yet Elias knew the tide would turn before dawn. He reached into his coat pocket, his fingers finding the '
        ),
        t('brass casing', [{ type: 'bold' }]),
        t(' of the pocket watch, ticking softly against the hush of the bay.'),
      ]),
      p([
        t(
          "A solitary lantern flickered on the wharf below—not the harbormaster's usual amber, but a pale, cold green that meant someone had crossed from the "
        ),
        t('outer reefs', [{ type: 'italic' }]),
        t('.'),
      ]),
      p([
        t(
          'Elias descended the iron spiral stair without lighting a lamp. Forty-two steps, each worn smooth at the center where two centuries of boots had turned toward the sea. When he pushed open the oak door at the base, the salt air struck him squarely, carrying the muffled sound of oars sliding silently out of rowlocks.'
        ),
      ]),
      { type: 'sceneBreak' },
      p([
        t(
          'The stranger waited beneath the awning of the old net shed, collar turned up against the drizzle. On the planks beside her boots sat a canvas satchel bound with hemp twine and sealed in faded crimson wax.'
        ),
      ]),
      p([
        t('"You\'re late," Elias said quietly, keeping his hand near the iron bolt of the door.'),
      ]),
      p([
        t('"And you left the lantern unlit," she replied. Her voice carried the clipped cadence of the northern islands. "If the harbor is still asleep, we have '),
        t('less than an hour', [{ type: 'italic' }]),
        t(' before the mail cutter rounds the headland."'),
      ]),
      { type: 'pageBreak' },
      p([
        t(
          'The lantern moved with deliberate slowness, tracing the line of the old seawall. Elias watched as the figure paused at the base of the stone steps, looking up toward the darkened tower. Inside the watchroom, the ledger lay open beside his teacup, the last three entries written in a handwriting that was unmistakably his grandfather\'s—yet dated fifty years after the man had vanished.'
        ),
      ]),
      p([
        t(
          'On the kitchen table, she unknotted the hemp twine and slid a single brass cylinder onto the scarred pine. Unlike the compass housings sold along the quay, this one bore no maker\'s mark—only a ring of fine engraved notches spaced unevenly around the rim.'
        ),
      ]),
      {
        type: 'blockquote',
        content: [
          p([
            t(
              'When the tide retreats beyond the seventh piling, listen to the glass. It remembers the names of ships the sea refused to keep.',
              [{ type: 'italic' }]
            ),
          ]),
        ],
      },
      p([
        t(
          'Elias turned the cylinder slowly toward the window. Outside, the clouds parted just enough to cast a thin silver ribbon across the mudflats. Far out along the breakwall, where the old glassworks chimneys rose like broken masts, a second green light blinked twice—and went dark.'
        ),
      ]),
    ],
  };

  const ch2Content: TiptapNode = {
    type: 'doc',
    content: [
      p([
        t(
          'The radio mast on the headland hummed against the gale, a tall rusted skeleton singing to the dark. For three hours, the signal had been nothing but the static murmur of cold tide and salt air, until the third frequency pulsed through the headphones.'
        ),
      ]),
      p([
        t('Arthur leaned forward, adjusting the dial with stiff, salt-bitten fingers. The needle flickered. In '),
        t('the silence between transmissions', [{ type: 'italic' }]),
        t(', the sea sounded heavier, an endless crush of black water against the shingles.'),
      ]),
      p([
        t(
          "Out on the water, a single low amber light blinked once, twice, then vanished into the mist. It wasn't the keeper's watch, nor the mail ferry."
        ),
      ]),
      p([
        t(
          'He wrote the coordinates in the margin of the logbook, graphite scraping against paper in the small hut. The lantern sputtered, smelling of kerosene and damp wool. Outside, the world was nothing but wind and the rhythmic crash of the surf.'
        ),
      ]),
      p([
        t(
          'By half past two, the gale eased into a steady drizzle that beaded on the glass panes. Arthur pulled the tin kettle onto the stove and checked the barometer again. It had dropped four millibars since midnight—sharp enough to bring the '
        ),
        t('autumn squall', [{ type: 'bold' }]),
        t(' rolling up the channel well before sunrise.'),
      ]),
      p([
        t(
          'A sharp double-tap sounded against the timber door. No one climbed the headland path after dark unless the harbor bell was ringing, and the bell had been silent since Tuesday. Arthur lowered the headphones to his shoulders, picked up the storm lantern, and drew the latch.'
        ),
      ]),
      p([
        t(
          'Martha stood on the wet gravel, rain dripping from the brim of her oilskin hat. She didn\'t offer a greeting. Instead, she held out a folded sheet of foolscap torn straight from the harbormaster\'s manifest.'
        ),
      ]),
      p([
        t('"The cutter never left port," she said. "So whatever is signaling off the shoals—'),
        t('it isn\'t ours', [{ type: 'italic' }]),
        t('."'),
      ]),
    ],
  };

  const ch3Content: TiptapNode = {
    type: 'doc',
    content: [
      p([
        t(
          'The tide was retreating when Julian finally reached the lower rocks, leaving behind a glistening fringe of bladderwrack and tidal pools that mirrored the overcast sky. He carried only a canvas satchel and a rusted brass lantern, its glass cloudy from years of sea spray. For generations, the keepers had lived by an unwritten rule, whispered to every apprentice who climbed the spiral stair: watch the rise, tend the flame, and '
        ),
        t('never cross the breakwater', [{ type: 'bold' }]),
        t(' after twilight. The sea was hungry, they said, and it had a memory.'),
      ]),
      p([
        t(
          'A cold wind off the sandbar whipped his woolen coat as he paused by the rusted iron mooring. Out past the harbor mouth, the lighthouse stood on its granite plinth, a solitary pillar of whitewashed stone against the gathering gloom. Already, the first faint pulse of amber light was stirring within the lantern room. It was early yet, but '
        ),
        t('the fog was moving fast', [{ type: 'italic' }]),
        t(', rolling in low across the shoals like smoke from an extinguished fire.'),
      ]),
      p([
        t(
          'Julian knelt by a deep pool, reaching into the freezing water to retrieve a smooth shard of dark green glass, its edges worn soft by decades of tumbling surf. He held it up to the dying daylight, looking for the tiny imperfections that only time could carve. There was a quiet rhythm to this life, a steady cadence of waves and wind that blurred the passing days into one long, continuous vigil.'
        ),
      ]),
    ],
  };

  const rawChapters: Array<{
    id: string;
    label: string;
    title: string;
    section: Chapter['section'];
    status: Chapter['status'];
    content: TiptapNode;
  }> = [
    {
      id: 'ch_front',
      label: 'Front Matter',
      title: 'Title & Dedication',
      section: 'front',
      status: 'final',
      content: frontContent,
    },
    {
      id: 'ch_1',
      label: 'Chapter 1',
      title: 'The Glass Harbor',
      section: 'body',
      status: 'revised',
      content: ch1Content,
    },
    {
      id: 'ch_2',
      label: 'Chapter 2',
      title: 'Salt & Signals',
      section: 'body',
      status: 'draft',
      content: ch2Content,
    },
    {
      id: 'ch_3',
      label: 'Chapter 3',
      title: "The Tide-Watcher's Lantern",
      section: 'body',
      status: 'outline',
      content: ch3Content,
    },
  ];

  const chapters: Chapter[] = rawChapters.map((rc, index) => {
    const metrics = countTextMetrics(rc.content);
    return {
      id: rc.id,
      bookId,
      label: rc.label,
      title: rc.title,
      section: rc.section,
      status: rc.status,
      order: index,
      content: rc.content,
      wordCount: metrics.words,
      charCount: metrics.chars,
      pageBreakCount: metrics.pageBreaks,
      createdAt: now - 86400000 * (10 - index),
      updatedAt: now - index * 3600000,
    };
  });

  const notes: BookNote[] = [
    {
      id: 'note_elias',
      bookId,
      title: 'Elias Ward',
      category: 'character',
      body: 'Acting keeper of the Glass Harbor tower. Quiet, observant, carries his grandfather’s brass pocket watch. Reluctant to believe in harbor folklore until the third dark night.',
      createdAt: now - 5000000,
      updatedAt: now - 1000000,
    },
    {
      id: 'note_martha',
      bookId,
      title: 'Martha Bell',
      category: 'character',
      body: 'Lives in the slate cottage above the pier. Forty years tracking tides and stormglass readings. First to suspect the green signal lamp is tied to the old glassworks.',
      createdAt: now - 4000000,
      updatedAt: now - 900000,
    },
    {
      id: 'note_glassworks',
      bookId,
      title: 'The Old Glassworks',
      category: 'location',
      body: 'Abandoned Victorian lens factory built directly on the outer basalt ridge. Only accessible on foot during the lowest spring tides (the “ebb of mirrors”).',
      createdAt: now - 3000000,
      updatedAt: now - 800000,
    },
  ];

  return { book, chapters, notes };
}

export async function ensureSeeded(): Promise<Book[]> {
  const existing = await db.books.orderBy('updatedAt').reverse().toArray();
  const hasGlassHarbor = existing.some((b) => b.id === 'book_glass_harbor');
  const hasAiBook = existing.some((b) => b.id === AI_APOCALYPSE_BOOK_ID);

  if (existing.length === 0) {
    const { book, chapters, notes } = buildSeedData();
    const ai = buildAiApocalypseBookData();
    await db.transaction('rw', db.books, db.chapters, db.notes, db.progress, async () => {
      await db.books.put(book);
      await db.chapters.bulkPut(chapters);
      await db.notes.bulkPut(notes);
      await db.books.put(ai.book);
      await db.chapters.bulkPut(ai.chapters);
      await db.notes.bulkPut(ai.notes);
      await db.progress.put({ date: todayKey(), wordsWritten: 820 });
    });
    return [ai.book, book];
  }

  // Ensure existing browsers also receive the full 52-page AI book (upgrading any earlier 6k-word draft)
  if (!hasAiBook) {
    const ai = buildAiApocalypseBookData();
    await db.transaction('rw', db.books, db.chapters, db.notes, async () => {
      await db.books.put(ai.book);
      await db.chapters.bulkPut(ai.chapters);
      await db.notes.bulkPut(ai.notes);
    });
    return [ai.book, ...existing];
  }

  // Upgrade any earlier bulleted/fragmented seed to the clean Continuous Prose edition
  const aiBook = existing.find((b) => b.id === AI_APOCALYPSE_BOOK_ID);
  if (aiBook && aiBook.subtitle !== AI_BOOK_EDITION_SUBTITLE) {
    const ai = buildAiApocalypseBookData();
    await db.transaction('rw', db.books, db.chapters, db.notes, async () => {
      await db.books.put(ai.book);
      await db.chapters.where('bookId').equals(AI_APOCALYPSE_BOOK_ID).delete();
      await db.chapters.bulkPut(ai.chapters);
      await db.notes.where('bookId').equals(AI_APOCALYPSE_BOOK_ID).delete();
      await db.notes.bulkPut(ai.notes);
    });
    return [ai.book, ...existing.filter((b) => b.id !== AI_APOCALYPSE_BOOK_ID)];
  }

  // Ensure existing AI book uses clean symmetric 0.74" margins
  if (
    aiBook &&
    (aiBook.settings.marginLeftIn !== aiBook.settings.marginRightIn ||
      aiBook.settings.marginTopIn !== aiBook.settings.marginBottomIn)
  ) {
    const upgraded: Book = {
      ...aiBook,
      settings: {
        ...aiBook.settings,
        marginTopIn: 0.74,
        marginBottomIn: 0.74,
        marginLeftIn: 0.74,
        marginRightIn: 0.74,
        lineHeight: 1.62,
      },
    };
    await db.books.put(upgraded);
    return existing.map((b) => (b.id === upgraded.id ? upgraded : b));
  }

  if (!hasGlassHarbor && existing.length > 0) {
    return existing;
  }
  return existing;
}

export function createEmptyDoc(): TiptapNode {
  return {
    type: 'doc',
    content: [{ type: 'paragraph', content: [] }],
  };
}

export async function createBookRecord(title: string, author = 'Author'): Promise<{
  book: Book;
  chapter: Chapter;
}> {
  const now = Date.now();
  const bookId = makeId('book');
  const book: Book = {
    id: bookId,
    title: title.trim() || 'Untitled Book',
    subtitle: '',
    author: author.trim() || 'Author',
    createdAt: now,
    updatedAt: now,
    settings: { ...DEFAULT_SETTINGS },
  };
  const chapter: Chapter = {
    id: makeId('ch'),
    bookId,
    label: 'Chapter 1',
    title: 'Opening Scene',
    section: 'body',
    status: 'draft',
    order: 0,
    content: createEmptyDoc(),
    wordCount: 0,
    charCount: 0,
    pageBreakCount: 0,
    createdAt: now,
    updatedAt: now,
  };
  await db.transaction('rw', db.books, db.chapters, async () => {
    await db.books.put(book);
    await db.chapters.put(chapter);
  });
  return { book, chapter };
}
