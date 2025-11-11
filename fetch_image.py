import requests
import json
import os

R18Enabled = 0

def fetch_image_metadata(
        api_url = 'https://api.lolicon.app/setu/v2',
        r18 = R18Enabled,
        proxy = 'pximg-cdn.chisato.space',
        excludeAI = True,
        aspectRatio = 'gt1',      # 竖图 lt1 横图 gt1 正方形 eq1
):
    print(f"Fetching image with R18={r18}, excludeAI={excludeAI}, aspectRatio={aspectRatio}")
    params = {
        'r18': int(r18),
        'proxy': proxy,
        'excludeAI': int(excludeAI),
        'aspectRatio': aspectRatio,
    }

    response = requests.get(api_url, params=params)
    if response.status_code == 200:
        data = response.json()
        if data['data']:
            return data['data'][0]
        else:
            raise Exception("No image data found in the API response")
    else:
        raise Exception(f"API request failed with status code {response.status_code}")