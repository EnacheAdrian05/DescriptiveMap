from cohere import Client
from dotenv import load_dotenv
from os import getenv
from flask import Flask, jsonify, request, Response, send_from_directory
from flask_cors import CORS

load_dotenv()
api_key = getenv("COHERE_API_KEY")
temp = float(getenv("TEMPERATURE"))
co = Client(api_key)
app = Flask(__name__)
CORS(app)

@app.route('/')
def index() -> Response:
    return send_from_directory(app.static_folder, 'index.html')


@app.route('/generate', methods=['POST'])
def generate() -> Response:
<<<<<<< HEAD
    prompt = request.get_json()["prompt"]
    if not prompt:
        return jsonify({"error": "Prompt is required"}), 400

=======
    req_body = request.get_json()
    if not req_body["name"]:
        return jsonify({"error": "Attraction name is required!"}), 400
    
    if not req_body["location"]:
        return jsonify({"error": "Attraction location is required!"}), 400
    
    if not req_body["coords"]:
        return jsonify({"error": "Attraction coordinates are required!"}), 400
    
    name = req_body["name"]
    location = req_body["location"]
    coords = req_body["coords"]
    prompt: str = f"""Write two clearly separated paragraphs about {name} in {location}, coordinates {coords}.
                    Paragraph 1: Describe the place and its significance in a concise way.
                    Paragraph 2: Provide a brief history or background.
                    Avoid coordinates and formatting."""
>>>>>>> 464255d (move prompt to backend + frontend refactoring)
    response = co.chat(
        model='command-a-03-2025',
        message=prompt,
        max_tokens=300,
        temperature=temp
    )

    text = response.text.strip()\
                        .replace('—', '-').replace('“', '"').replace('”', '"')\
                        .replace('‘', "'").replace('’', "'").replace('**', '')
                        
    response.text = text
    
    return jsonify({"response": response.text,}), 200
    
    
app.run(host='localhost', port=5000, debug=True)
