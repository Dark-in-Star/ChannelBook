// Ad platforms Channelbook can connect to, with the access each one asks for.
// Sample ad accounts stand in for what the platform would return after sign-in.
const INR = 'INR · Asia/Kolkata';
export const CONNECTORS = [
  {
    id:'meta', name:'Meta Business', platforms:['Facebook','Instagram'], method:'oauth', provider:'Facebook',
    desc:'Facebook and Instagram ads run from the same Meta ad account, so one sign-in connects both.',
    scopes:[
      ['ads_read','Read campaign performance and insights'],
      ['ads_management','Create and edit campaigns and ads'],
      ['business_management','See the ad accounts in your Business portfolio'],
      ['pages_show_list','List the Facebook Pages you manage'],
      ['instagram_basic','See the Instagram accounts linked to those Pages'],
    ],
    accounts:[
      { id:'act_1029384756102938', name:'Sample Client · Main', meta:INR },
      { id:'act_5647382910564738', name:'Sample Client · Performance', meta:INR },
    ],
    assets:['Sample Client (Facebook Page)','@sampleclient.in (Instagram)'],
    requirements:['Admin or Advertiser access to the ad account in Meta Business Suite','Your Instagram professional account linked to a Facebook Page'],
    manage:'https://business.facebook.com/settings', docs:'https://developers.facebook.com/docs/marketing-apis',
  },
  {
    id:'google', name:'Google Ads', platforms:['Google','YouTube'], method:'oauth', provider:'Google',
    desc:'Search, Display and YouTube campaigns are all managed in Google Ads.',
    scopes:[['https://www.googleapis.com/auth/adwords','See, edit, create and delete your Google Ads campaigns and reports']],
    accounts:[
      { id:'482-193-5570', name:'Sample Client · Search', meta:INR },
      { id:'731-604-2218', name:'Sample Client · YouTube', meta:INR },
    ],
    requirements:['Standard or Admin access to the Google Ads account','If you use a manager (MCC) account, sign in with an email that can access it'],
    manage:'https://myaccount.google.com/connections', docs:'https://developers.google.com/google-ads/api/docs/start',
  },
  {
    id:'linkedin', name:'LinkedIn Campaign Manager', platforms:['LinkedIn'], method:'oauth', provider:'LinkedIn',
    desc:'Sponsored content, lead gen forms and text ads from Campaign Manager.',
    scopes:[
      ['r_ads','Read your ad accounts'],
      ['rw_ads','Create and manage campaigns'],
      ['r_ads_reporting','Read campaign reports'],
      ['r_organization_social','Read your Company Page posts for sponsored content'],
    ],
    accounts:[{ id:'508912334', name:'Sample Client India', meta:INR }],
    requirements:['Account Manager or Campaign Manager role on the ad account'],
    manage:'https://www.linkedin.com/mypreferences/d/data-sharing-for-permitted-services', docs:'https://learn.microsoft.com/en-us/linkedin/marketing/',
  },
  {
    id:'sharechat', name:'ShareChat & Moj Ads', platforms:['ShareChat'], method:'manual',
    desc:'Reporting access for third-party tools is set up through your ShareChat account manager.',
    requirements:['Advertiser ID from your ShareChat Ads dashboard','Email address of your ShareChat account manager'],
  },
];
export const connectorFor = platform => CONNECTORS.find(c => c.platforms.includes(platform));
