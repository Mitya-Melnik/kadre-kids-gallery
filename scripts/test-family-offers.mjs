import test from "node:test";
import assert from "node:assert/strict";
import {getFamilyOffer} from "../server/family-offers.mjs";
const on = date => Date.parse(date);
test("December scan offers future Jan-Feb shoots, regular stays regular",()=>{const t=on("2026-12-03T22:00:00+03:00");assert.equal(getFamilyOffer("/gift",t).price,9900);assert.equal(getFamilyOffer("/family",t).price,12900);assert.equal(getFamilyOffer("/gift",t).canvasSaving,6850)});
test("Moscow end boundary is exclusive; no expired discount",()=>{assert.equal(getFamilyOffer("/gift",on("2027-02-28T23:59:59+03:00")).price,9900);const e=getFamilyOffer("/gift",on("2027-03-01T00:00:00+03:00"));assert.equal(e.price,12900);assert.equal(e.phase,"ended");assert.equal(e.campaign,null)});
test("regular offer does not depend on attribution",()=>{assert.equal(getFamilyOffer("/family",on("2027-01-10T12:00:00+03:00")).nominal,0);assert.equal(getFamilyOffer("/gift",on("2026-11-30T23:59:59+03:00")).phase,"upcoming")});
