/**
 * Canonical Stand obtainment fields.
 * Guide pages render Arrow Shard / Corpse Part / Special Method from this file.
 *
 * Field rules
 * - arrowShard: Yes only for stands in the standard Arrow Shard roll pool.
 *   Official Trello: Arrow Shards cannot grant unobtainable stands or stands
 *   with specific obtainment methods.
 * - corpsePart: Yes when a Corpse Part merge can grant the stand, including
 *   body-part or condition-specific merges (Left Arm, Saint's Heart, Winter).
 * - specialMethod: extra path or targeting condition. Use "—" for a plain roll.
 */
(function (root) {
    const STANDARD = 'Standard random roll';

    function stand(id, name, href, arrowShard, corpsePart, specialMethod) {
        return { id, name, href, arrowShard, corpsePart, specialMethod };
    }

    function randomStand(id, name, href, specialMethod) {
        return stand(id, name, href, true, true, specialMethod || STANDARD);
    }

    const stands = [
        randomStand('the-world', 'The World', '/stands/the-world/'),
        stand(
            'd4c',
            'D4C',
            '/stands/d4c/',
            false,
            true,
            "Saint's Heart merge after a Sandtown pit sacrifice. Standless with 125+ career kills; 16% chance with a 15 current killstreak."
        ),
        randomStand('killer-queen', 'Killer Queen', '/stands/killer-queen/'),
        randomStand(
            'star-platinum',
            'Star Platinum',
            '/stands/star-platinum/',
            'Standard random roll. Evolves into Star Platinum | The World with Star\'s Essence.'
        ),
        stand(
            'star-platinum-the-world',
            'Star Platinum | The World',
            '/stands/star-platinum-the-world/',
            false,
            false,
            "Evolve Star Platinum with Star's Essence. Official Trello: Star's Essence has a 1/50 chance to be obtained from using timestop movement with Star Platinum."
        ),
        randomStand('king-crimson', 'King Crimson', '/stands/king-crimson/'),
        randomStand('gold-experience', 'Gold Experience', '/stands/gold-experience/'),
        randomStand('crazy-diamond', 'Crazy Diamond', '/stands/crazy-diamond/'),
        stand(
            'tusk-acts',
            'Tusk Acts 1-4',
            '/stands/tusk-acts/',
            false,
            true,
            "Saint's Left Arm fusion. Official Trello lists a 6% chance. Crippled passive: reduced movement, no sprint, no guns."
        ),
        randomStand('hierophant-green', 'Hierophant Green', '/stands/hierophant-green/'),
        randomStand('silver-chariot', 'Silver Chariot', '/stands/silver-chariot/'),
        randomStand('magicians-red', 'Magicians Red', '/stands/magicians-red/'),
        randomStand('purple-haze', 'Purple Haze', '/stands/purple-haze/'),
        randomStand(
            'green-day',
            'Green Day',
            '/stands/green-day/',
            'Standard random roll. Official showcase does not list a unique obtainment route.'
        ),
        randomStand('stone-free', 'Stone Free', '/stands/stone-free/'),
        randomStand('whitesnake', 'Whitesnake', '/stands/whitesnake/'),
        randomStand('twau', 'TWAU', '/stands/twau/'),
        randomStand('hermit-purple', 'Hermit Purple', '/stands/hermit-purple/'),
        randomStand('tubular-bells', 'Tubular Bells', '/stands/tubular-bells/'),
        randomStand('hey-ya', 'Hey Ya', '/stands/hey-ya/'),
        randomStand('20th-century-boy', '20th Century Boy', '/stands/20th-century-boy/'),
        randomStand('mandom', 'Mandom', '/stands/mandom/'),
        stand(
            'white-album',
            'White Album',
            '/stands/white-album/',
            false,
            true,
            'About 8% chance when merging with any Corpse Part during the Winter season.'
        ),
        randomStand('kraftwerk', 'Kraftwerk', '/stands/kraftwerk/'),
        randomStand('oyecomova', 'Oyecomova', '/stands/oyecomova/'),
        randomStand('six-pistols', 'Six Pistols', '/stands/six-pistols/'),
        randomStand('sticky-fingers', 'Sticky Fingers', '/stands/sticky-fingers/'),
        stand(
            'c-moon',
            'C-MOON',
            '/stands/c-moon/',
            false,
            false,
            "Have Whitesnake, complete Pucci's quest and Green Baby steps, then merge the Green Baby with Whitesnake."
        ),
        randomStand('cream', 'Cream', '/stands/cream/'),
        randomStand('the-hand', 'The Hand', '/stands/the-hand/'),
        randomStand('weather-report', 'Weather Report', '/stands/weather-report/'),
        randomStand('soft-and-wet', 'Soft & Wet', '/stands/soft-and-wet/'),
        randomStand('cream-starter', 'Cream Starter', '/stands/cream-starter/'),
        randomStand('oasis', 'Oasis', '/stands/oasis/'),
        randomStand('metallica', 'Metallica', '/stands/metallica/'),
        stand(
            'emperor',
            'Emperor',
            '/stands/emperor/',
            false,
            true,
            'About 8% chance when fusing with a Corpse Part while holding out any gun.'
        ),
        randomStand('mr-president', 'Mr. President', '/stands/mr-president/'),
        randomStand('the-fool', 'The Fool', '/stands/the-fool/'),
        stand(
            'ball-breaker',
            'Ball Breaker',
            '/stands/ball-breaker/',
            false,
            true,
            '10% chance when fusing with a Corpse Part while possessing maximum spin mastery.'
        ),
        randomStand(
            'catch-the-rainbow',
            'Catch The Rainbow',
            '/stands/catch-the-rainbow/',
            'Standard random roll. Official Trello card is marked wip and does not list a unique route.'
        ),
        randomStand('chocolate-disco', 'Chocolate Disco', '/stands/chocolate-disco/'),
        stand(
            'oh-lonesome-me',
            'Oh Lonesome Me',
            '/stands/oh-lonesome-me/',
            false,
            true,
            '100% chance when fusing with a Corpse Part while holding a lasso.'
        ),
        stand(
            'gold-experience-requiem',
            'Gold Experience Requiem',
            '/stands/gold-experience-requiem/',
            false,
            false,
            'Unobtainable / Spec. Cannot be granted by Arrow Shard or Corpse Part rolls.'
        )
    ];

    const data = {
        version: '2026-12-22',
        sourceNote: 'Canonical obtainment fields for every Stand on this wiki. Yes/No values follow the official Arrow Shard rule: unobtainable stands and stands with specific obtainment methods are excluded from Arrow Shard rolls.',
        stands,
        byId: Object.fromEntries(stands.map((item) => [item.id, item])),
        arrowShardExcluded: stands.filter((item) => !item.arrowShard),
        specialMethods: stands.filter((item) => item.specialMethod !== STANDARD && !item.specialMethod.startsWith('Standard random roll')),
        corpseSpecialMethods: stands.filter((item) => item.corpsePart && item.specialMethod !== STANDARD && !item.specialMethod.startsWith('Standard random roll'))
    };

    root.STAND_OBTAINMENT = data;
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = data;
    }
})(typeof window !== 'undefined' ? window : global);
