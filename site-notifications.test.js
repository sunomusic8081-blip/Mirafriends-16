import test from 'node:test';
import assert from 'node:assert/strict';
import {getAppMintNotificationState,enableAppMintNotifications,openAppMintNotificationSettings,sendAppMintTestNotification} from './site-notifications.js';

test('notification bridge safely reports unavailable outside AppMint', async()=>{
  const oldWindow=globalThis.window;
  try {
    delete globalThis.window;
    assert.equal(await getAppMintNotificationState(),'unavailable');
    assert.deepEqual(await enableAppMintNotifications(),{state:'unavailable',changed:false,openedSettings:false});
    assert.equal(await openAppMintNotificationSettings(),false);
    assert.deepEqual(await sendAppMintTestNotification(),{ok:false,reason:'unavailable'});
  } finally { if(oldWindow!==undefined)globalThis.window=oldWindow; }
});

test('notification bridge calls AppMint permission and settings helpers', async()=>{
  const oldWindow=globalThis.window;
  try {
    globalThis.window={AppMint:{getNotificationState:async()=>'granted',enableNotifications:async()=>({state:'granted',changed:true,openedSettings:false}),openNotificationSettings:async()=>true},WebToApk:{notify:()=>true}};
    assert.equal(await getAppMintNotificationState(),'granted');
    assert.equal((await enableAppMintNotifications()).state,'granted');
    assert.equal(await openAppMintNotificationSettings(),true);
    assert.equal((await sendAppMintTestNotification()).ok,true);
  } finally { if(oldWindow!==undefined)globalThis.window=oldWindow; else delete globalThis.window; }
});

test('push identity and inbox helpers use the AppMint native bridge safely', async()=>{
  const {setAppMintPushUser,getAppMintPushInbox,markAppMintPushRead}=await import('./site-notifications.js');
  const oldWindow=globalThis.window;
  const calls=[];
  try {
    globalThis.window={AppMint:{setPushUser:id=>calls.push(['user',id])},WebToApk:{getPushInbox:()=>JSON.stringify([{id:'n1',title:'Aviso'}]),markPushRead:id=>calls.push(['read',id])}};
    assert.equal(setAppMintPushUser('account-123'),true);
    assert.deepEqual(getAppMintPushInbox(),[{id:'n1',title:'Aviso'}]);
    assert.equal(markAppMintPushRead('n1'),true);
    assert.deepEqual(calls,[['user','account-123'],['read','n1']]);
    assert.equal(setAppMintPushUser(''),true);
  } finally { if(oldWindow!==undefined)globalThis.window=oldWindow; else delete globalThis.window; }
});
