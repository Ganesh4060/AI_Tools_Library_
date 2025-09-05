from flask import Flask, render_template, jsonify, request
from flask_mysqldb import MySQL
import MySQLdb.cursors

app = Flask(__name__)

# MySQL Configuration - Update with your credentials
app.config['MYSQL_HOST'] = 'localhost'
app.config['MYSQL_USER'] = 'root'
app.config['MYSQL_PASSWORD'] = '12129090'  # Add your MySQL password here
app.config['MYSQL_DB'] = 'ai_tools_db'

mysql = MySQL(app)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/tools')
def get_tools():
    """Get all tools from database"""
    try:
        cursor = mysql.connection.cursor(MySQLdb.cursors.DictCursor)
        cursor.execute("SELECT * FROM tools ORDER BY added_at DESC")
        tools = cursor.fetchall()
        cursor.close()
        return jsonify(tools)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/tools/category/<category>')
def get_tools_by_category(category):
    """Get tools by category"""
    try:
        cursor = mysql.connection.cursor(MySQLdb.cursors.DictCursor)
        cursor.execute("SELECT * FROM tools WHERE category = %s ORDER BY added_at DESC", (category,))
        tools = cursor.fetchall()
        cursor.close()
        return jsonify(tools)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/tools', methods=['POST'])
def add_tool():
    """Add a new tool to database"""
    try:
        data = request.json
        cursor = mysql.connection.cursor()
        cursor.execute(
            "INSERT INTO tools (name, description, url, category) VALUES (%s, %s, %s, %s)",
            (data['name'], data['description'], data['url'], data['category'])
        )
        mysql.connection.commit()
        cursor.close()
        return jsonify({'message': 'Tool added successfully'}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/categories')
def get_categories():
    """Get all unique categories"""
    try:
        cursor = mysql.connection.cursor()
        cursor.execute("SELECT DISTINCT category FROM tools")
        categories = [row[0] for row in cursor.fetchall()]
        cursor.close()
        return jsonify(categories)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True)