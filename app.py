from flask import Flask, jsonify, render_template, request
from fetch_image import fetch_image_metadata
import os

app = Flask(
    __name__,
    static_url_path='/',
    template_folder='frontend',
    static_folder='frontend'
)


@app.route('/')
def index():
    return render_template('index.html')




@app.route('/api/getRandom')
def get_random_image():
    params = request.args
    R18Enabled = int(params.get('r18', 0))
    try:
        image_metadata = fetch_image_metadata(r18=R18Enabled)
        return jsonify(
            {
                'code': 200,
                'data': {
                    'ImageUrl': image_metadata['urls']['original'],
                    'tags': image_metadata['tags'],
                    'title': image_metadata['title'],
                    'author': image_metadata['author'],
                    'uid': image_metadata['uid'],
                    'pid': image_metadata['pid'],
                }
            }
        )
    
    except Exception as e:
        return jsonify(
            {
                'code': 500,
                'message': str(e)
            }
        ), 500
    


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)