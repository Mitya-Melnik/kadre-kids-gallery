/** Shared commercial rules. No secrets; used by browser and API. */
export const familyProduct = Object.freeze({id:"family_story",title:"Семейная история",price:12900,canvasRetail:3850,canvasSize:"30 × 45 см"});
export const familyCampaigns = Object.freeze({
  newyear_2027: Object.freeze({id:"newyear_2027",partner:"Футболика",nominal:3000,bookingFrom:"2026-12-01T00:00:00+03:00",shootFrom:"2027-01-01",shootThrough:"2027-02-28",endsExclusive:"2027-03-01T00:00:00+03:00",tags:["newyear_2027","footballika","gift_certificate"]})
});
export const defaultGiftCampaign = "newyear_2027";
export function getFamilyOffer(path, now=Date.now()) {
  const campaign=path==="/gift"?familyCampaigns[defaultGiftCampaign]:null;
  const active=!!campaign && now>=Date.parse(campaign.bookingFrom) && now<Date.parse(campaign.endsExclusive);
  return {product:familyProduct,campaign:active?campaign:null,phase:!campaign?"regular":active?"active":now<Date.parse(campaign.bookingFrom)?"upcoming":"ended",nominal:active?campaign.nominal:0,price:familyProduct.price-(active?campaign.nominal:0),canvasSaving:active?campaign.nominal+familyProduct.canvasRetail:0};
}
