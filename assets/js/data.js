import { CONTENT } from './content.js';

export const API_KEY = 'AIzaSyADiqRV4cXQX6fhyaYUP53t1jyXgUsUr04';
export const CHANNEL_ID = 'UCFVnfxEu8tQoxROOVxBKa4A';

export const VIDEOS = CONTENT.videos;
export const POSTS = CONTENT.posts;
export const TIMELINE = CONTENT.timeline;
export const GALLERY = CONTENT.gallery;
export const PARTNERS = CONTENT.partners;

export const EQUIPMENT = [
  {name:'Микрофон', value:'FIFINE K669B'},
  {name:'Наушники', value:'HyperX Cloud II'},
  {name:'ПК', value:'Ryzen 5 + RTX 3060'},
  {name:'Запись', value:'OBS Studio'}
];

export const FAVORITE_GAMES = [
  {title:'Red Dead Redemption 2', cover:'https://img.youtube.com/vi/XveyWFT4PxA/hqdefault.jpg'},
  {title:'Nova RP', cover:'https://img.youtube.com/vi/aLNo4g-Kq18/hqdefault.jpg'},
  {title:'Hands Over', cover:'https://img.youtube.com/vi/xZ01ts2Fp2Y/hqdefault.jpg'}
];

export const SCHEDULE = [
  {day:'Пятница', time:'18:00', note:'Новое видео'},
  {day:'Суббота', time:'20:00', note:'Стрим (если запланирован)'}
];

export const POLL = {
  question:'Какое видео следующим?',
  options:[
    'Разбор ROB RUN',
    'Nova RP — серия',
    'Хоррор-марафон'
  ]
};

export function formatDate(iso){
  return new Date(iso).toLocaleDateString('ru-RU', {day:'numeric', month:'short', year:'numeric'});
}