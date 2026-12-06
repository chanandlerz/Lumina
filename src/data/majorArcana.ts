import { TarotCardData } from '../engines/types';

export const MAJOR_ARCANA: TarotCardData[] = [
  {
    id: 'major-0',
    number: 0,
    name: 'The Fool',
    arcana: 'major',
    element: 'Air',
    keywordsUpright: ['openness', 'first step', 'unscripted'],
    keywordsReversed: ['hesitation', 'recklessness', 'overthinking'],
    uprightMeaning:
      'Stepping into unfamiliar territory without needing every outcome guaranteed. Curiosity outweighs the need for a polished plan.',
    reversedMeaning:
      'Holding back out of fear of looking inexperienced, or leaping without checking the ground beneath your feet.',
    reflectionPrompt: 'Where are you waiting for certainty before taking a small, reversible step?',
  },
  {
    id: 'major-1',
    number: 1,
    name: 'The Magician',
    arcana: 'major',
    element: 'Air',
    keywordsUpright: ['agency', 'skill', 'focus'],
    keywordsReversed: ['scattered effort', 'self-doubt', 'posturing'],
    uprightMeaning:
      'You already hold the practical tools required for the task in front of you. Directing attention to one clear channel turns intention into form.',
    reversedMeaning:
      'Energy is leaking into too many half-started projects, or you are doubting capabilities you have already proven.',
    reflectionPrompt: 'Which single skill or resource in your hands deserves your full focus today?',
  },
  {
    id: 'major-2',
    number: 2,
    name: 'The High Priestess',
    arcana: 'major',
    element: 'Water',
    keywordsUpright: ['quiet knowing', 'patience', 'observation'],
    keywordsReversed: ['ignoring intuition', 'noise', 'over-explaining'],
    uprightMeaning:
      'Not everything needs to be spoken or decided immediately. Sitting quietly with what you notice reveals subtler truths than forcing an answer.',
    reversedMeaning:
      'Drowning out your own quiet judgment with external opinions or rushing to fill an uncomfortable silence.',
    reflectionPrompt: 'What do you already sense to be true, even if you have not put it into words yet?',
  },
  {
    id: 'major-3',
    number: 3,
    name: 'The Empress',
    arcana: 'major',
    element: 'Earth',
    keywordsUpright: ['nourishment', 'cultivation', 'ease'],
    keywordsReversed: ['depletion', 'neglect', 'over-giving'],
    uprightMeaning:
      'Growth happens through steady care and sensory presence rather than pressure. Tend to what sustains your body and creative energy.',
    reversedMeaning:
      'Giving care to everyone else while your own reserves run dry, or expecting results without tending the soil.',
    reflectionPrompt: 'What in your daily life needs gentle, consistent tending right now?',
  },
  {
    id: 'major-4',
    number: 4,
    name: 'The Emperor',
    arcana: 'major',
    element: 'Fire',
    keywordsUpright: ['structure', 'stewardship', 'boundaries'],
    keywordsReversed: ['rigidity', 'control', 'avoidance'],
    uprightMeaning:
      'Clear boundaries and reliable routines create the safety needed for real freedom. Stand firm in what you are responsible for.',
    reversedMeaning:
      'Clinging to control out of anxiety, or avoiding the necessary structure that would make things simpler.',
    reflectionPrompt: 'Where would a clear, kind boundary bring immediate relief?',
  },
  {
    id: 'major-5',
    number: 5,
    name: 'The Hierophant',
    arcana: 'major',
    element: 'Earth',
    keywordsUpright: ['tradition', 'mentorship', 'shared values'],
    keywordsReversed: ['dogma', 'unconventional path', 'questioning'],
    uprightMeaning:
      'Learning from established craft, trusted teachers, or principles that have stood the test of time.',
    reversedMeaning:
      'Outgrowing a rulebook or expectation that no longer fits your lived reality. Time to think for yourself.',
    reflectionPrompt: 'Which inherited belief are you keeping out of habit rather than conviction?',
  },
  {
    id: 'major-6',
    number: 6,
    name: 'The Lovers',
    arcana: 'major',
    element: 'Air',
    keywordsUpright: ['alignment', 'honest choice', 'reciprocity'],
    keywordsReversed: ['indecision', 'misalignment', 'people-pleasing'],
    uprightMeaning:
      'A moment of conscious choice where your actions match your actual values. Real connection requires showing up as you are.',
    reversedMeaning:
      'Splitting your attention to keep everyone comfortable, leaving yourself divided.',
    reflectionPrompt: 'What choice feels most honest to who you are becoming?',
  },
  {
    id: 'major-7',
    number: 7,
    name: 'The Chariot',
    arcana: 'major',
    element: 'Water',
    keywordsUpright: ['momentum', 'direction', 'self-command'],
    keywordsReversed: ['stalling', 'forcefulness', 'drift'],
    uprightMeaning:
      'Forward movement comes from holding opposing impulses in balance and steering with steady resolve.',
    reversedMeaning:
      'Pushing harder when the direction itself is unclear, or letting competing priorities pull you off course.',
    reflectionPrompt: 'Are you steering toward something meaningful, or just staying busy?',
  },
  {
    id: 'major-8',
    number: 8,
    name: 'Strength',
    arcana: 'major',
    element: 'Fire',
    keywordsUpright: ['calm courage', 'patience', 'soft power'],
    keywordsReversed: ['self-criticism', 'exhaustion', 'impatience'],
    uprightMeaning:
      'True steadiness is quiet and compassionate. Meeting your own resistance with patience rather than force.',
    reversedMeaning:
      'Being overly harsh with yourself when energy is low, or mistaking tension for strength.',
    reflectionPrompt: 'How can you meet a difficult moment today with steadiness instead of force?',
  },
  {
    id: 'major-9',
    number: 9,
    name: 'The Hermit',
    arcana: 'major',
    element: 'Earth',
    keywordsUpright: ['solitude', 'discernment', 'inner light'],
    keywordsReversed: ['isolation', 'avoidance', 'restlessness'],
    uprightMeaning:
      'Stepping back from the noise to hear your own thoughts clearly. Solitude here is restorative, not lonely.',
    reversedMeaning:
      'Withdrawing out of defensiveness, or filling every quiet hour so you do not have to reflect.',
    reflectionPrompt: 'What becomes clearer when you step away from other people’s urgency?',
  },
  {
    id: 'major-10',
    number: 10,
    name: 'Wheel of Fortune',
    arcana: 'major',
    element: 'Fire',
    keywordsUpright: ['turning point', 'cycles', 'adaptability'],
    keywordsReversed: ['resistance to change', 'bad timing', 'repetition'],
    uprightMeaning:
      'Circumstances are shifting. You cannot control the whole wheel, only how grounded you remain as it turns.',
    reversedMeaning:
      'Fighting a natural transition or repeating an old pattern hoping for a different result.',
    reflectionPrompt: 'What cycle in your life is naturally ready to turn?',
  },
  {
    id: 'major-11',
    number: 11,
    name: 'Justice',
    arcana: 'major',
    element: 'Air',
    keywordsUpright: ['clarity', 'fairness', 'accountability'],
    keywordsReversed: ['bias', 'avoiding truth', 'imbalance'],
    uprightMeaning:
      'Seeing a situation clearly without sugarcoating or blame. Every cause has its honest effect.',
    reversedMeaning:
      'Tipping the scales to avoid an uncomfortable truth, or judging yourself more harshly than anyone else.',
    reflectionPrompt: 'Where do you need to be completely candid with yourself?',
  },
  {
    id: 'major-12',
    number: 12,
    name: 'The Hanged Man',
    arcana: 'major',
    element: 'Water',
    keywordsUpright: ['pause', 'reframe', 'surrender'],
    keywordsReversed: ['stagnation', 'martyrdom', 'impatience'],
    uprightMeaning:
      'A deliberate pause that changes how you see the problem. Letting go of urgency opens a fresh angle.',
    reversedMeaning:
      'Feeling stuck in limbo without using the pause to reflect, or sacrificing your needs unnecessarily.',
    reflectionPrompt: 'If you stopped trying to fix this for 24 hours, what new perspective might appear?',
  },
  {
    id: 'major-13',
    number: 13,
    name: 'Death',
    arcana: 'major',
    element: 'Water',
    keywordsUpright: ['closure', 'composting', 'clean slate'],
    keywordsReversed: ['clinging', 'fear of endings', 'lingering'],
    uprightMeaning:
      'An honest ending that makes room for what comes next. Release what has already finished its season.',
    reversedMeaning:
      'Holding onto a role, habit, or dynamic long after its vitality has faded.',
    reflectionPrompt: 'What are you ready to lay down cleanly so something new has space?',
  },
  {
    id: 'major-14',
    number: 14,
    name: 'Temperance',
    arcana: 'major',
    element: 'Fire',
    keywordsUpright: ['moderation', 'blending', 'pacing'],
    keywordsReversed: ['extremes', 'impatience', 'friction'],
    uprightMeaning:
      'Finding the middle cadence between effort and rest. Small, patient adjustments create lasting harmony.',
    reversedMeaning:
      'Swinging between all-or-nothing bursts, leaving little room for steady integration.',
    reflectionPrompt: 'Where could a gentler, more sustainable pace serve you better?',
  },
  {
    id: 'major-15',
    number: 15,
    name: 'The Devil',
    arcana: 'major',
    element: 'Earth',
    keywordsUpright: ['attachment', 'shadow', 'honest desire'],
    keywordsReversed: ['release', 'awareness', 'reclaiming agency'],
    uprightMeaning:
      'Noticing where a habit, fear, or desire has quiet leverage over your choices. Awareness is the first step to freedom.',
    reversedMeaning:
      'Recognizing that the chain is looser than it looked, and choosing to step out of an old loop.',
    reflectionPrompt: 'What habit or obligation feels heavier than it actually needs to be?',
  },
  {
    id: 'major-16',
    number: 16,
    name: 'The Tower',
    arcana: 'major',
    element: 'Fire',
    keywordsUpright: ['sudden clarity', 'upheaval', 'truth'],
    keywordsReversed: ['delayed change', 'softened impact', 'denial'],
    uprightMeaning:
      'A fragile assumption gives way so you can stand on solid ground. Uncomfortable, yet deeply clarifying.',
    reversedMeaning:
      'Sensing that a structure is shaky and choosing to dismantle it gradually before it falls.',
    reflectionPrompt: 'What truth has become too clear to keep ignoring?',
  },
  {
    id: 'major-17',
    number: 17,
    name: 'The Star',
    arcana: 'major',
    element: 'Air',
    keywordsUpright: ['quiet hope', 'renewal', 'openness'],
    keywordsReversed: ['discouragement', 'disconnection', 'fatigue'],
    uprightMeaning:
      'A calm breath after a demanding season. Trusting that steady recovery and clarity are already underway.',
    reversedMeaning:
      'Feeling momentarily cynical or disconnected from what once inspired you. Rest before deciding.',
    reflectionPrompt: 'What small sign of steadiness or hope can you acknowledge today?',
  },
  {
    id: 'major-18',
    number: 18,
    name: 'The Moon',
    arcana: 'major',
    element: 'Water',
    keywordsUpright: ['ambiguity', 'subconscious', 'patience'],
    keywordsReversed: ['lifting fog', 'clarity', 'facing fear'],
    uprightMeaning:
      'Walking through mist where shapes are not yet distinct. Move carefully without inventing worst-case stories.',
    reversedMeaning:
      'The fog is beginning to thin, revealing what was actually there beneath your worries.',
    reflectionPrompt: 'Which fear right now is based on projection rather than fact?',
  },
  {
    id: 'major-19',
    number: 19,
    name: 'The Sun',
    arcana: 'major',
    element: 'Fire',
    keywordsUpright: ['warmth', 'clarity', 'vitality'],
    keywordsReversed: ['muted joy', 'overexposure', 'burnout'],
    uprightMeaning:
      'Uncomplicated warmth and straightforward clarity. Let yourself enjoy what is working without second-guessing it.',
    reversedMeaning:
      'Success or brightness feels slightly dimmed by fatigue or perfectionism.',
    reflectionPrompt: 'What simple, genuine source of warmth is right in front of you?',
  },
  {
    id: 'major-20',
    number: 20,
    name: 'Judgement',
    arcana: 'major',
    element: 'Fire',
    keywordsUpright: ['awakening', 'integration', 'calling'],
    keywordsReversed: ['self-doubt', 'ignoring the call', 'regret'],
    uprightMeaning:
      'Looking back at your past choices with forgiveness and integrating the lesson into a clearer next chapter.',
    reversedMeaning:
      'Staying stuck in self-reproach or hesitating to answer a direction you know is yours.',
    reflectionPrompt: 'What past chapter are you ready to forgive and integrate?',
  },
  {
    id: 'major-21',
    number: 21,
    name: 'The World',
    arcana: 'major',
    element: 'Earth',
    keywordsUpright: ['completion', 'wholeness', 'integration'],
    keywordsReversed: ['unfinished business', 'delay', 'restlessness'],
    uprightMeaning:
      'A meaningful cycle reaches its natural completion. Pause to honor how far you have come before beginning again.',
    reversedMeaning:
      'One or two loose ends remain before you can cleanly close this chapter.',
    reflectionPrompt: 'What deserves to be celebrated as complete before you move on?',
  },
];
