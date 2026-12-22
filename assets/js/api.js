import { API_KEY, CHANNEL_ID } from './data.js';

export function parseDuration(iso){
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if(!m) return 0;
  return parseInt(m[1]||0,10)*3600 + parseInt(m[2]||0,10)*60 + parseInt(m[3]||0,10);
}

export async function fetchChannelVideos(){
  const chRes = await fetch(`https://www.googleapis.com/youtube/v3/channels?part=contentDetails&id=${CHANNEL_ID}&key=${API_KEY}`);
  const chData = await chRes.json();
  if(chData.error) throw new Error(chData.error.message);
  const uploads = chData.items[0].contentDetails.relatedPlaylists.uploads;

  const plRes = await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&maxResults=50&playlistId=${uploads}&key=${API_KEY}`);
  const plData = await plRes.json();
  if(plData.error) throw new Error(plData.error.message);
  const items = plData.items || [];
  if(!items.length) throw new Error('no videos');

  const ids = items.map(it => it.contentDetails.videoId).join(',');
  const vRes = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=contentDetails,snippet,statistics&id=${ids}&key=${API_KEY}`);
  const vData = await vRes.json();
  if(vData.error) throw new Error(vData.error.message);
  return vData.items || [];
}
