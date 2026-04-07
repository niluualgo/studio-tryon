import os
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename

app = Flask(__name__)
CORS(app) 

# Create our necessary folders
UPLOAD_FOLDER = 'uploads'
DEMO_FOLDER = 'demo_database'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(DEMO_FOLDER, exist_ok=True)

@app.route('/generate', methods=['POST'])
def generate_fit():
    if 'person_image' not in request.files or 'garment_image' not in request.files:
        return jsonify({"error": "Missing images"}), 400

    person_file = request.files['person_image']
    garment_file = request.files['garment_image']

    # 1. Figure out the base names of the uploads (e.g., "1" and "a")
    person_name, _ = os.path.splitext(secure_filename(person_file.filename))
    garment_name, _ = os.path.splitext(secure_filename(garment_file.filename))
    
    # 2. The exact filename we are looking for (e.g., "1a")
    target_base_name = f"{person_name}{garment_name}"

    # ==========================================
    # SCAN THE DIRECTORY FOR A MATCHING FILENAME
    # ==========================================
    found_filename = None
    
    # Loop through every file inside the demo_database folder
    for existing_file in os.listdir(DEMO_FOLDER):
        # Split the existing file into its name and its extension
        existing_name, _ = os.path.splitext(existing_file)
        
        # If the name matches (e.g., existing_name "1a" == target "1a")
        if existing_name == target_base_name:
            found_filename = existing_file
            break # Stop looking, we found it!

    # ==========================================
    # SERVE THE RESULT OR THROW AN ERROR
    # ==========================================
    if found_filename:
        print(f"SUCCESS: Found '{found_filename}' in the hidden folder! Serving instantly.")
        result_url = f"http://127.0.0.1:5000/demo/{found_filename}"
        return jsonify({"generated_image_url": result_url})
    
    else:
        error_msg = f"Oops! I looked for any image named '{target_base_name}' (like {target_base_name}.jpg or {target_base_name}.png), but it wasn't there."
        print(f"FAILED: {error_msg}")
        return jsonify({"error": error_msg}), 404

# Route to serve the cached files
@app.route('/demo/<filename>')
def serve_demo_file(filename):
    return send_from_directory(DEMO_FOLDER, filename)

@app.route('/')
def home():
    return send_from_directory('.', 'index.html')

@app.route('/script.js')
def script():
    return send_from_directory('.', 'script.js')

if __name__ == '__main__':
    app.run(debug=True, port=5000)