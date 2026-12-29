# Kaavish Era

An unofficial fan archive of Jaffer Zaidi and Kaavish: 25 recordings with meanings and credits, the story since 1998, concerts, films, and a playable raag Gunkali.

Live: https://kaavish-era.vercel.app

## Run it

```
npm install
npm run dev
```

`npm run build` writes the finished site to `dist/`.

## Update it

Songs, concerts, timeline, films and sources are all in `src/data.js`.

- **New videos** appear by themselves: `api/latest.js` reads the band's public YouTube feed.
- **Concerts** move from next to past by date. Add new ones to `shows`.
- **New songs** go in `songs`, with a YouTube id and a Spotify track id.

## Rights

Music, video and lyrics belong to their owners and are only linked or embedded from YouTube and Spotify. Full lyrics are not reproduced. The portrait's photographer is not known to this project; please get in touch for credit or removal.

Built with Vite, GSAP and Lenis.
