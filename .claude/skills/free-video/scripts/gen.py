#!/usr/bin/env python3
"""Free images and video with Agnes AI. Only models listed at $0 are allowed."""
import argparse, base64, json, mimetypes, os, sys, time, urllib.error, urllib.parse, urllib.request

BASE = 'https://apihub.agnes-ai.com'
IMAGE, VIDEO = 'agnes-image-2.5-flash', 'agnes-video-2.5-flash'

def call(path, body=None):
    req = urllib.request.Request(BASE + path, data=json.dumps(body).encode() if body else None, headers={
        'Authorization': 'Bearer ' + os.environ.get('AGNES_API_KEY', 'set-by-proxy'),
        'Content-Type': 'application/json', 'User-Agent': 'free-video/1.0'})
    for attempt in range(4):
        try:
            return json.load(urllib.request.urlopen(req, timeout=240))
        except urllib.error.HTTPError as e:
            text = e.read().decode(errors='replace')[:500]
            if e.code == 401:
                sys.exit('401: no valid Agnes key. See "Key" in SKILL.md.')
            if e.code not in (429, 502, 503, 504) or attempt == 3:
                sys.exit(f'HTTP {e.code}: {text}')
            time.sleep(20 * (attempt + 1))

def ref(p):
    if p.startswith('http'):
        return p
    if os.path.exists(p + '.url'):
        return open(p + '.url').read().strip()
    mime = mimetypes.guess_type(p)[0] or 'image/png'
    return f'data:{mime};base64,' + base64.b64encode(open(p, 'rb').read()).decode()

def save(url, out):
    req = urllib.request.Request(url, headers={'User-Agent': 'free-video/1.0'})
    data = urllib.request.urlopen(req, timeout=240).read()
    open(out, 'wb').write(data)
    print('saved', out, len(data) // 1024, 'KB')

def image(a):
    body = {'model': IMAGE, 'prompt': a.prompt, 'size': a.size, 'ratio': a.ratio, 'extra_body': {'response_format': 'url'}}
    if a.ref:
        body['image'] = [ref(r) for r in a.ref]
    item = call('/v1/images/generations', body)['data'][0]
    if item.get('url'):
        save(item['url'], a.out)
        open(a.out + '.url', 'w').write(item['url'])
    else:
        open(a.out, 'wb').write(base64.b64decode(item['b64_json']))
        print('saved', a.out)

def video(a):
    body = {'model': VIDEO, 'prompt': a.prompt, 'seconds': str(a.seconds), 'size': '720P', 'aspect_ratio': a.ratio,
            'mode': 'keyframe' if a.first or a.last else 'text'}
    if a.first: body['first_frame'] = ref(a.first)
    if a.last: body['last_frame'] = ref(a.last)
    if a.seed is not None: body['seed'] = a.seed
    vid = a.resume or call('/v1/videos', body)['video_id']
    print('video_id', vid, flush=True)
    q = urllib.parse.urlencode({'video_id': vid, 'model_name': VIDEO})
    end = time.time() + a.wait
    while time.time() < end:
        r = call('/agnesapi?' + q)
        if r['status'] == 'completed':
            return save(r['url'], a.out)
        if r['status'] == 'failed':
            sys.exit(f"failed: {r.get('error')}")
        time.sleep(5)
    sys.exit(f'still rendering; run again with --resume {vid}')

p = argparse.ArgumentParser(description=__doc__)
s = p.add_subparsers(dest='cmd', required=True)
i = s.add_parser('image'); v = s.add_parser('video')
for x in (i, v):
    x.add_argument('prompt'); x.add_argument('out'); x.add_argument('--ratio', default='16:9')
i.add_argument('--size', default='2K'); i.add_argument('--ref', nargs='*')
v.add_argument('--first'); v.add_argument('--last'); v.add_argument('--seed', type=int); v.add_argument('--resume')
v.add_argument('--seconds', type=int, default=5, choices=range(4, 13)); v.add_argument('--wait', type=int, default=540)
a = p.parse_args()
{'image': image, 'video': video}[a.cmd](a)
