import { useEffect } from "react";
import { useLocation } from "react-router-dom";
const key="dk_family_entry_tracking_v1";
const names={utm_source:"utmSource",utm_medium:"utmMedium",utm_campaign:"utmCampaign",utm_content:"utmContent",utm_term:"utmTerm",yclid:"yclid"} as const;
type Tracking=Record<string,string>;
function read():Tracking {try {return JSON.parse(sessionStorage.getItem(key)||"{}")||{}}catch{return {}}}
export function rememberTracking(search:string):Tracking {
 const old=read(), params=new URLSearchParams(search), has=Object.keys(names).some(k=>params.has(k));
 const next:Tracking=has?{}:{...old};
 if(has) for(const [query,field] of Object.entries(names))next[field]=(params.get(query)||"").slice(0,160);
 if(!next.referrer)next.referrer=(document.referrer||"").split("?")[0].slice(0,300);
 try{sessionStorage.setItem(key,JSON.stringify(next))}catch{}
 return next;
}
export function EntryTracking(){const {search}=useLocation();useEffect(()=>{rememberTracking(search)},[search]);return null;}
export function familyTracking(){return rememberTracking(window.location.search);}
