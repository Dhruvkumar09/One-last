import { Browser } from '@capacitor/browser';
import { Camera, CameraSource, CameraResultType } from '@capacitor/camera';
import { Clipboard } from '@capacitor/clipboard';
import { Share } from '@capacitor/share';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';
import { ToolManager, num, objectSchema, str, stringProp, type ToolDefinition } from '../ToolManager';
import { NativeTools, type MediaAction, type VolumeDirection } from '../../native/bridge';

export function createTools(onActivity: (text: string, ok: boolean) => void): ToolManager {
  const toolsList: ToolDefinition[] = [
    {
      name: 'openWebsite',
      description: 'Open a website in the device browser.',
      parameters: objectSchema({ url: stringProp('The full URL, including https://') }, ['url']),
      summary: (a) => `Opening ${str(a, 'url')}`,
      run: async (args) => {
        const url = str(args, 'url');
        if (!/^https?:\/\//i.test(url)) return { ok: false, error: 'URL must start with https://' };
        await Browser.open({ url });
        return { ok: true, url };
      },
    },

    {
      name: 'searchGoogle',
      description: 'Search the web with Google.',
      parameters: objectSchema({ query: stringProp('The search query') }, ['query']),
      summary: (a) => `Searching for ${str(a, 'query')}`,
      run: async (args) => {
        await Browser.open({ url: `https://www.google.com/search?q=${encodeURIComponent(str(args, 'query'))}` });
        return { ok: true };
      },
    },

    {
      name: 'openYouTube',
      description: 'Open YouTube, optionally searching for something or playing a specific video.',
      parameters: objectSchema({
        query: stringProp('Optional search term'),
        videoId: stringProp('Optional YouTube video ID'),
      }),
      summary: (a) => {
        const query = str(a, 'query');
        return query ? `Opening YouTube: ${query}` : 'Opening YouTube';
      },
      run: async (args) => {
        const videoId = str(args, 'videoId');
        const query = str(args, 'query');
        let url = 'https://www.youtube.com';
        if (videoId) url = `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
        else if (query) url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
        await Browser.open({ url });
        return { ok: true };
      },
    },

    {
      name: 'openMaps',
      description: 'Open Google Maps at a place, address, or search term.',
      parameters: objectSchema({ place: stringProp('Address, place name, or search term') }, ['place']),
      summary: (a) => `Opening Maps for ${str(a, 'place')}`,
      run: async (args) => {
        await Browser.open({ url: `https://www.google.com/maps/search/${encodeURIComponent(str(args, 'place'))}` });
        return { ok: true };
      },
    },

    {
      name: 'openSettings',
      description: 'Open the Android settings app, optionally at a specific pane.',
      parameters: objectSchema({
        pane: stringProp('Which settings screen', ['main', 'wifi', 'bluetooth', 'battery', 'apps', 'sound', 'display']),
      }),
      summary: (a) => `Opening ${str(a, 'pane', 'settings')} settings`,
      run: (args) => NativeTools.openSettings(str(args, 'pane', 'main')),
    },

    {
      name: 'callContact',
      description: 'Open the phone dialer with a number filled in. The user presses call themselves.',
      parameters: objectSchema({ number: stringProp('The phone number to dial') }, ['number']),
      summary: (a) => `Dialer ready for ${str(a, 'number')}`,
      run: (args) => NativeTools.call(str(args, 'number')),
    },

    {
      name: 'sendMessage',
      description: 'Open the messaging app with a draft SMS. The user presses send themselves.',
      parameters: objectSchema(
        { number: stringProp('Recipient phone number'), text: stringProp('Message body') },
        ['number', 'text'],
      ),
      summary: (a) => `Message drafted to ${str(a, 'number')}`,
      run: (args) => NativeTools.sms(str(args, 'number'), str(args, 'text')),
    },

    {
      name: 'createReminder',
      description: 'Schedule a reminder notification a number of minutes from now.',
      parameters: objectSchema(
        { text: stringProp('What to be reminded about'), minutes: stringProp('Minutes from now') },
        ['text', 'minutes'],
      ),
      summary: (a) => `Reminder in ${str(a, 'minutes')} min`,
      run: async (args) => {
        const minutes = Math.max(0, num(args, 'minutes', 5));
        const permission = await LocalNotifications.requestPermissions();
        if (permission.display !== 'granted') return { ok: false, error: 'Notification permission denied' };
        const id = Date.now() % 2_147_483_647;
        await LocalNotifications.schedule({
          notifications: [
            { id, title: 'Lyraa reminder', body: str(args, 'text'), schedule: { at: new Date(Date.now() + minutes * 60_000) } },
          ],
        });
        return { ok: true, minutes };
      },
    },

    {
      name: 'openCamera',
      description: 'Open the camera app.',
      summary: () => 'Opening the camera',
      run: () => NativeTools.openCamera(),
    },

    {
      name: 'takePhoto',
      description: 'Take a photo from inside Lyraa.',
      summary: () => 'Taking a photo',
      run: async () => {
        const photo = await Camera.getPhoto({ source: CameraSource.Camera, resultType: CameraResultType.Uri, quality: 90 });
        return { ok: true, path: photo.webPath ?? null };
      },
    },

    {
      name: 'openGallery',
      description: 'Open the photo gallery.',
      summary: () => 'Opening your gallery',
      run: async () => {
        if (Capacitor.isNativePlatform()) return NativeTools.openGallery();
        const photo = await Camera.getPhoto({ source: CameraSource.Photos, resultType: CameraResultType.Uri, quality: 90 });
        return { ok: true, path: photo.webPath ?? null };
      },
    },

    {
      name: 'controlMusic',
      description: 'Control media playback on the device.',
      parameters: objectSchema(
        { action: stringProp('Playback control', ['play', 'pause', 'next', 'previous', 'toggle']) },
        ['action'],
      ),
      summary: (a) => `Music: ${str(a, 'action', 'toggle')}`,
      run: (args) => NativeTools.media(str(args, 'action', 'toggle') as MediaAction),
    },

    {
      name: 'setVolume',
      description: 'Raise, lower, mute, or unmute the media volume.',
      parameters: objectSchema(
        { direction: stringProp('Which way', ['up', 'down', 'mute', 'unmute']), steps: stringProp('How many steps, default 1') },
        ['direction'],
      ),
      summary: (a) => `Volume ${str(a, 'direction')}`,
      run: (args) => NativeTools.volume(str(args, 'direction', 'up') as VolumeDirection, Math.round(num(args, 'steps', 1))),
    },

    {
      name: 'setAlarm',
      description: 'Set an alarm for a specific time of day.',
      parameters: objectSchema(
        { hour: stringProp('Hour, 0 to 23'), minute: stringProp('Minute, 0 to 59'), label: stringProp('Optional label') },
        ['hour', 'minute'],
      ),
      summary: (a) => `Alarm at ${str(a, 'hour')}:${str(a, 'minute').padStart(2, '0')}`,
      run: (args) =>
        NativeTools.alarm(Math.round(num(args, 'hour', 7)), Math.round(num(args, 'minute', 0)), str(args, 'label')),
    },

    {
      name: 'setTimer',
      description: 'Start a countdown timer.',
      parameters: objectSchema({ seconds: stringProp('Length of the timer in seconds') }, ['seconds']),
      summary: (a) => `Timer for ${str(a, 'seconds')}s`,
      run: (args) => NativeTools.timer(Math.max(1, Math.round(num(args, 'seconds', 60)))),
    },

    {
      name: 'openCalculator',
      description: 'Open the calculator app.',
      summary: () => 'Opening the calculator',
      run: () => NativeTools.calculator(),
    },

    {
      name: 'flashlightOn',
      description: 'Turn the flashlight on.',
      summary: () => 'Flashlight on',
      run: () => NativeTools.flashlight(true),
    },

    {
      name: 'flashlightOff',
      description: 'Turn the flashlight off.',
      summary: () => 'Flashlight off',
      run: () => NativeTools.flashlight(false),
    },

    {
      name: 'copyToClipboard',
      description: 'Copy text to the clipboard.',
      parameters: objectSchema({ text: stringProp('The text to copy') }, ['text']),
      summary: () => 'Copied to clipboard',
      run: async (args) => {
        await Clipboard.write({ string: str(args, 'text') });
        return { ok: true };
      },
    },

    {
      name: 'shareText',
      description: 'Open the Android share sheet with some text.',
      parameters: objectSchema({ text: stringProp('The text to share'), title: stringProp('Optional title') }, ['text']),
      summary: () => 'Opening the share sheet',
      run: async (args) => {
        await Share.share({ text: str(args, 'text'), title: str(args, 'title') || undefined });
        return { ok: true };
      },
    },
  ];

  return new ToolManager(onActivity).registerAll(toolsList);
}
