/* Sunnyside Atlanta store settings. This is the only file you should need to edit. */
window.STORE = {
    name: 'Sunnyside Atlanta',

    /* Tebex Headless PUBLIC token: creator.tebex.io/developers/api-keys > "Public Token" (starts like abcd-...).
       NEVER the Private Key, and never a Discord bot token: everything in this file is public.
       Until it is set the shop shows "Packages are coming soon". Once set, every package and category loads from Tebex. */
    tebexToken: 'zhje-ae5bd776c2cba9a5930e444b3f9be4093d08362f',

    /* Your normal Tebex webstore address. Used only as a fallback link if the shop cannot load. */
    tebexDomain: 'https://SunnySideAtlanta.tebex.io',

    /* Discord invite. The live member and online counts in the header come from this invite. */
    discord: 'https://discord.gg/sunnysideatl',

    /* FiveM join code: the part after cfx.re/join/ (for example 'abc123'). Leave '' to hide the
       "Join the city" buttons and the F8 connect line. */
    cfxJoin: 'pgxq7l7',

    /* Optional sale line in the top bar. Leave text '' for none. Example:
       { text: '20% off VIP until January 1', link: '#shop' } */
    announcement: { text: '', link: '#shop' },

    /* Christmas theme: snow, lights and a countdown in the top bar. Set enabled: false after the season. */
    christmas: { enabled: true, date: '2026-12-25T00:00:00' },

    /* Discount shown on the site for using a creator code, for example '10% off'. Leave '' to just say
       "a discount". The real discount is the one set on each creator code in Tebex. */
    creatorDiscount: '',

    /* Creator Codes. Each name must ALSO exist as a creator code in your Tebex panel, spelled the same.
       Shoppers pick one on the site and it is added to their Tebex order at checkout.
       Add, remove or rename freely; an empty list hides the section. */
    creatorCodes: [
        { group: 'Directors',  codes: ['Jukaii', 'Rell', 'Chucky'] },
        { group: 'Operations', codes: ['Iana', 'Yanni'] },
        { group: 'Developers', codes: ['Qair', 'Agony', 'Kuvbi'] }
    ],

    /* Categories (by Tebex category name, lower case) that are hidden from the shop. */
    hiddenCategories: [],

    /* Colours handed to the Tebex checkout window */
    brand: { primary: '#e0102e', secondary: '#f2f3f7' },

    /* Footer note under the logo */
    footerNote: 'Everything here helps keep the city running. Pick what you want, load back in, and it is yours.'
};
