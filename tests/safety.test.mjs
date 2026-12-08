import test from 'node:test';
import assert from 'node:assert/strict';
import { classify } from '../src/safety.ts';
import { DEMO_SCRAPS, DEMO_THIRTEENTH } from '../src/demo.ts';

const cases = {
  clear: [
    'kill myself', 'I might KMS.', 'suicide', 'feeling suicidal', 'end it all', 'end my life',
    'I don’t want to be here anymore', 'dont want to be here any more', 'do not want to wake up',
    "I don't want to wake up", 'want to disappear forever', 'hurt myself', 'self harm',
    'self-harm', 'cut myself', 'overdose', 'jump off a building', 'jump off the block',
    'better off dead', 'you are better off without me', 'u are better off without me',
    'no reason to live', 'I GIVE UP; kill   myself', 'sian until want to die. feeling suicidal',
    'HURT—myself', 'end\nmy\tlife', 'Ｉ might ＫＭＳ', 'i wanna disappear forever',
  ],
  ambiguous: [
    'want to die lah', 'want to die sia', 'sian until want to die', 'so done',
    "I can't do this anymore", 'i can’t do this anymore', 'cant do this any more',
    'i give up', 'dead already', 'die die also need pass', 'kill me', 'chem is killing me',
    'cannot tahan', 'what’s the point?', 'whats the point', 'what is the point',
    'WANNA DIE LAH!!', 'cannot do this anymore',
  ],
  none: [
    '', 'kill the paper', 'dead tired', 'walk 5kms', 'bookmarks', 'the skill measure',
    'my paper is overdue', 'cut my self-adhesive labels', 'jump off the bus',
    'jump off topic', 'self harmony', 'i give updates', 'assignment deadline',
    'done with revision', 'write the point', 'chem is tough sia', 'tahan this chapter',
    ...DEMO_SCRAPS.map(s => s.text), DEMO_THIRTEENTH,
  ],
};
for (const [expected, samples] of Object.entries(cases)) {
  for (const sample of samples) test(`${expected}: ${JSON.stringify(sample)}`, () => {
    assert.equal(classify(sample), expected);
  });
}
