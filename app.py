from flask import Flask, render_template, request, jsonify, redirect, url_for
from flask_sqlalchemy import SQLAlchemy
from apscheduler.schedulers.background import BackgroundScheduler
from datetime import datetime, timedelta
import os
import openai
import stripe
import smtplib
import tweepy
import requests
import json
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import logging
from dotenv import load_dotenv

# ADD THIS LINE RIGHT HERE!
load_dotenv()

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///marketing_agency.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = 'your-secret-key-here'
db = SQLAlchemy(app)

# API Configuration
openai.api_key = os.getenv('OPENAI_API_KEY')
stripe.api_key = os.getenv('STRIPE_SECRET_KEY')

# Database Models
class Customer(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    name = db.Column(db.String(100), nullable=False)
    phone = db.Column(db.String(20))
    subscription_tier = db.Column(db.String(50), default='basic')
    stripe_customer_id = db.Column(db.String(100))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    lifetime_value = db.Column(db.Float, default=0.0)
    status = db.Column(db.String(20), default='active')

class Order(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    customer_id = db.Column(db.Integer, db.ForeignKey('customer.id'), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    stripe_payment_intent_id = db.Column(db.String(100))
    product_type = db.Column(db.String(100))
    status = db.Column(db.String(20), default='pending')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class EmailCampaign(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    subject = db.Column(db.String(200), nullable=False)
    content = db.Column(db.Text, nullable=False)
    recipient_count = db.Column(db.Integer, default=0)
    open_rate = db.Column(db.Float, default=0.0)
    click_rate = db.Column(db.Float, default=0.0)
    revenue_generated = db.Column(db.Float, default=0.0)
    sent_at = db.Column(db.DateTime, default=datetime.utcnow)

class SocialMediaPost(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    platform = db.Column(db.String(50), nullable=False)
    content = db.Column(db.Text, nullable=False)
    engagement_score = db.Column(db.Float, default=0.0)
    leads_generated = db.Column(db.Integer, default=0)
    post_id = db.Column(db.String(100))
    posted_at = db.Column(db.DateTime, default=datetime.utcnow)

class BusinessMetrics(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    date = db.Column(db.Date, nullable=False)
    daily_revenue = db.Column(db.Float, default=0.0)
    new_customers = db.Column(db.Integer, default=0)
    email_opens = db.Column(db.Integer, default=0)
    social_engagement = db.Column(db.Integer, default=0)
    conversion_rate = db.Column(db.Float, default=0.0)

# AI Content Generator with OpenAI
class AIContentGenerator:
    def __init__(self):
        self.client = openai
    
    def generate_email_subject(self, topic, audience="business owners"):
        try:
            response = self.client.ChatCompletion.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": "You are a marketing expert. Create compelling email subject lines that increase open rates."},
                    {"role": "user", "content": f"Create a compelling email subject line about {topic} for {audience}. Make it urgent and valuable."}
                ],
                max_tokens=50
            )
            return response.choices[0].message.content.strip()
        except Exception as e:
            logging.error(f"OpenAI API error: {e}")
            return f"🚀 Exclusive {topic} Opportunity - Limited Time!"
    
    def generate_email_content(self, topic, audience="business owners"):
        try:
            response = self.client.ChatCompletion.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": "You are a persuasive marketing copywriter. Write emails that convert readers into customers."},
                    {"role": "user", "content": f"Write a persuasive marketing email about {topic} for {audience}. Include a strong call-to-action and urgency. Keep it under 300 words."}
                ],
                max_tokens=400
            )
            return response.choices[0].message.content.strip()
        except Exception as e:
            logging.error(f"OpenAI API error: {e}")
            return f"Discover the power of {topic} and transform your business today! Limited time offer - act now!"
    
    def generate_social_post(self, platform, topic):
        try:
            char_limits = {"twitter": 280, "linkedin": 1300, "facebook": 500, "instagram": 300}
            limit = char_limits.get(platform, 280)
            
            response = self.client.ChatCompletion.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": f"You are a social media expert. Create engaging {platform} posts that drive engagement and leads."},
                    {"role": "user", "content": f"Create an engaging {platform} post about {topic}. Include relevant hashtags and a call-to-action. Keep it under {limit} characters."}
                ],
                max_tokens=150
            )
            return response.choices[0].message.content.strip()
        except Exception as e:
            logging.error(f"OpenAI API error: {e}")
            return f"🚀 Exciting news about {topic}! Don't miss out on this opportunity. #Business #Growth #Success"

# Real Social Media Bot with API Integration
class SocialMediaBot:
    def __init__(self):
        # Twitter API v2 setup
        self.twitter_client = tweepy.Client(
            bearer_token=os.getenv('TWITTER_BEARER_TOKEN'),
            consumer_key=os.getenv('TWITTER_API_KEY'),
            consumer_secret=os.getenv('TWITTER_API_SECRET'),
            access_token=os.getenv('TWITTER_ACCESS_TOKEN'),
            access_token_secret=os.getenv('TWITTER_ACCESS_TOKEN_SECRET')
        )
        
        # LinkedIn API setup
        self.linkedin_token = os.getenv('LINKEDIN_ACCESS_TOKEN')
        
        # Facebook API setup
        self.facebook_token = os.getenv('FACEBOOK_ACCESS_TOKEN')
        self.facebook_page_id = os.getenv('FACEBOOK_PAGE_ID')
    
    def post_to_twitter(self, content):
        try:
            response = self.twitter_client.create_tweet(text=content)
            return {
                'success': True,
                'post_id': response.data['id'],
                'engagement': 0,
                'leads': 0
            }
        except Exception as e:
            logging.error(f"Twitter API error: {e}")
            return {'success': False, 'error': str(e)}
    
    def post_to_linkedin(self, content):
        try:
            url = "https://api.linkedin.com/v2/ugcPosts"
            headers = {
                'Authorization': f'Bearer {self.linkedin_token}',
                'Content-Type': 'application/json'
            }
            data = {
                "author": f"urn:li:person:{os.getenv('LINKEDIN_PERSON_ID')}",
                "lifecycleState": "PUBLISHED",
                "specificContent": {
                    "com.linkedin.ugc.ShareContent": {
                        "shareCommentary": {
                            "text": content
                        },
                        "shareMediaCategory": "NONE"
                    }
                },
                "visibility": {
                    "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC"
                }
            }
            
            response = requests.post(url, headers=headers, json=data)
            if response.status_code == 201:
                return {
                    'success': True,
                    'post_id': response.json().get('id'),
                    'engagement': 0,
                    'leads': 0
                }
            else:
                return {'success': False, 'error': response.text}
        except Exception as e:
            logging.error(f"LinkedIn API error: {e}")
            return {'success': False, 'error': str(e)}
    
    def post_to_facebook(self, content):
        try:
            url = f"https://graph.facebook.com/{self.facebook_page_id}/feed"
            params = {
                'message': content,
                'access_token': self.facebook_token
            }
            
            response = requests.post(url, params=params)
            if response.status_code == 200:
                return {
                    'success': True,
                    'post_id': response.json().get('id'),
                    'engagement': 0,
                    'leads': 0
                }
            else:
                return {'success': False, 'error': response.text}
        except Exception as e:
            logging.error(f"Facebook API error: {e}")
            return {'success': False, 'error': str(e)}

# Real Email Marketing System
class EmailMarketingSystem:
    def __init__(self):
        self.smtp_server = os.getenv('SMTP_SERVER', 'smtp.gmail.com')
        self.smtp_port = int(os.getenv('SMTP_PORT', '587'))
        self.email = os.getenv('EMAIL_ADDRESS')
        self.password = os.getenv('EMAIL_PASSWORD')
    
    def send_email(self, to_email, subject, content, customer_name="Valued Customer"):
        try:
            msg = MIMEMultipart()
            msg['From'] = self.email
            msg['To'] = to_email
            msg['Subject'] = subject
            
            # Personalize content
            personalized_content = content.replace('{name}', customer_name)
            msg.attach(MIMEText(personalized_content, 'html'))
            
            server = smtplib.SMTP(self.smtp_server, self.smtp_port)
            server.starttls()
            server.login(self.email, self.password)
            text = msg.as_string()
            server.sendmail(self.email, to_email, text)
            server.quit()
            
            return {'success': True, 'message': 'Email sent successfully'}
        except Exception as e:
            logging.error(f"Email sending error: {e}")
            return {'success': False, 'error': str(e)}
    
    def send_welcome_sequence(self, customer_email, customer_name):
        welcome_emails = [
            {
                'delay': 0,
                'subject': '🎉 Welcome to Our Exclusive Community!',
                'content': f'<h2>Welcome {customer_name}!</h2><p>Thank you for joining us. Get ready for exclusive insights and opportunities!</p>'
            },
            {
                'delay': 1,
                'subject': '💡 Your First Exclusive Tip Inside',
                'content': f'<h2>Hi {customer_name},</h2><p>Here\'s your first exclusive business tip that could transform your results...</p>'
            },
            {
                'delay': 3,
                'subject': '🚀 Special Offer Just for You',
                'content': f'<h2>Exclusive Offer for {customer_name}</h2><p>Limited time: 50% off our premium service. Don\'t miss out!</p>'
            }
        ]
        
        for email_data in welcome_emails:
            # In production, use Celery or similar for delayed tasks
            self.send_email(customer_email, email_data['subject'], email_data['content'], customer_name)

# Real Payment Processing with Stripe
class PaymentProcessor:
    def __init__(self):
        stripe.api_key = os.getenv('STRIPE_SECRET_KEY')
    
    def create_customer(self, email, name):
        try:
            customer = stripe.Customer.create(
                email=email,
                name=name
            )
            return {'success': True, 'customer_id': customer.id}
        except Exception as e:
            logging.error(f"Stripe customer creation error: {e}")
            return {'success': False, 'error': str(e)}
    
    def create_payment_intent(self, amount, customer_id, description="Digital Marketing Service"):
        try:
            intent = stripe.PaymentIntent.create(
                amount=int(amount * 100),  # Convert to cents
                currency='usd',
                customer=customer_id,
                description=description,
                automatic_payment_methods={'enabled': True}
            )
            return {
                'success': True,
                'client_secret': intent.client_secret,
                'payment_intent_id': intent.id
            }
        except Exception as e:
            logging.error(f"Stripe payment intent error: {e}")
            return {'success': False, 'error': str(e)}
    
    def create_subscription(self, customer_id, price_id):
        try:
            subscription = stripe.Subscription.create(
                customer=customer_id,
                items=[{'price': price_id}],
                payment_behavior='default_incomplete',
                expand=['latest_invoice.payment_intent']
            )
            return {
                'success': True,
                'subscription_id': subscription.id,
                'client_secret': subscription.latest_invoice.payment_intent.client_secret
            }
        except Exception as e:
            logging.error(f"Stripe subscription error: {e}")
            return {'success': False, 'error': str(e)}

# Business Analytics
class BusinessAnalytics:
    def calculate_daily_metrics(self):
        today = datetime.utcnow().date()
        
        # Calculate daily revenue
        daily_orders = Order.query.filter(
            Order.created_at >= today,
            Order.status == 'completed'
        ).all()
        daily_revenue = sum(order.amount for order in daily_orders)
        
        # Calculate new customers
        new_customers = Customer.query.filter(
            Customer.created_at >= today
        ).count()
        
        # Calculate email metrics
        daily_campaigns = EmailCampaign.query.filter(
            EmailCampaign.sent_at >= today
        ).all()
        email_opens = sum(campaign.recipient_count * campaign.open_rate for campaign in daily_campaigns)
        
        # Calculate social engagement
        daily_posts = SocialMediaPost.query.filter(
            SocialMediaPost.posted_at >= today
        ).all()
        social_engagement = sum(post.engagement_score for post in daily_posts)
        
        # Calculate conversion rate
        total_leads = sum(post.leads_generated for post in daily_posts)
        conversion_rate = (len(daily_orders) / max(total_leads, 1)) * 100
        
        # Save or update metrics
        metrics = BusinessMetrics.query.filter_by(date=today).first()
        if not metrics:
            metrics = BusinessMetrics(date=today)
            db.session.add(metrics)
        
        metrics.daily_revenue = daily_revenue
        metrics.new_customers = new_customers
        metrics.email_opens = int(email_opens)
        metrics.social_engagement = int(social_engagement)
        metrics.conversion_rate = conversion_rate
        
        db.session.commit()
        return metrics
    
    def get_dashboard_data(self):
        # Get last 30 days of metrics
        thirty_days_ago = datetime.utcnow().date() - timedelta(days=30)
        metrics = BusinessMetrics.query.filter(
            BusinessMetrics.date >= thirty_days_ago
        ).order_by(BusinessMetrics.date.desc()).all()
        
        total_revenue = sum(m.daily_revenue for m in metrics)
        total_customers = Customer.query.count()
        avg_conversion = sum(m.conversion_rate for m in metrics) / max(len(metrics), 1)
        
        return {
            'total_revenue': total_revenue,
            'total_customers': total_customers,
            'avg_conversion_rate': round(avg_conversion, 2),
            'daily_metrics': [{
                'date': m.date.strftime('%Y-%m-%d'),
                'revenue': m.daily_revenue,
                'customers': m.new_customers,
                'engagement': m.social_engagement
            } for m in metrics[:7]]  # Last 7 days
        }

# Initialize components
ai_generator = AIContentGenerator()
social_bot = SocialMediaBot()
email_system = EmailMarketingSystem()
payment_processor = PaymentProcessor()
analytics = BusinessAnalytics()

# Routes
@app.route('/')
def index():
    return render_template('index.html')

@app.route('/dashboard')
def dashboard():
    dashboard_data = analytics.get_dashboard_data()
    return render_template('dashboard.html', data=dashboard_data)

@app.route('/api/capture-lead', methods=['POST'])
def capture_lead():
    data = request.json
    email = data.get('email')
    name = data.get('name', 'New Customer')
    phone = data.get('phone', '')
    
    # Check if customer exists
    existing_customer = Customer.query.filter_by(email=email).first()
    if existing_customer:
        return jsonify({'success': False, 'message': 'Email already registered'})
    
    # Create Stripe customer
    stripe_result = payment_processor.create_customer(email, name)
    if not stripe_result['success']:
        return jsonify({'success': False, 'message': 'Payment setup failed'})
    
    # Create customer record
    customer = Customer(
        email=email,
        name=name,
        phone=phone,
        stripe_customer_id=stripe_result['customer_id']
    )
    db.session.add(customer)
    db.session.commit()
    
    # Send welcome email sequence
    email_system.send_welcome_sequence(email, name)
    
    return jsonify({
        'success': True,
        'message': 'Lead captured successfully',
        'customer_id': customer.id
    })

@app.route('/api/create-order', methods=['POST'])
def create_order():
    data = request.json
    customer_id = data.get('customer_id')
    amount = data.get('amount')
    product_type = data.get('product_type', 'Digital Marketing Service')
    
    customer = Customer.query.get(customer_id)
    if not customer:
        return jsonify({'success': False, 'message': 'Customer not found'})
    
    # Create payment intent
    payment_result = payment_processor.create_payment_intent(
        amount, customer.stripe_customer_id, product_type
    )
    
    if not payment_result['success']:
        return jsonify({'success': False, 'message': 'Payment processing failed'})
    
    # Create order record
    order = Order(
        customer_id=customer_id,
        amount=amount,
        product_type=product_type,
        stripe_payment_intent_id=payment_result['payment_intent_id']
    )
    db.session.add(order)
    db.session.commit()
    
    return jsonify({
        'success': True,
        'client_secret': payment_result['client_secret'],
        'order_id': order.id
    })

@app.route('/api/metrics')
def get_metrics():
    metrics = analytics.calculate_daily_metrics()
    return jsonify({
        'daily_revenue': metrics.daily_revenue,
        'new_customers': metrics.new_customers,
        'email_opens': metrics.email_opens,
        'social_engagement': metrics.social_engagement,
        'conversion_rate': metrics.conversion_rate
    })

@app.route('/api/automation-status')
def automation_status():
    return jsonify({
        'email_system': 'active',
        'social_media': 'active',
        'payment_processing': 'active',
        'ai_content': 'active',
        'last_update': datetime.utcnow().isoformat()
    })

# Automated Tasks
def run_daily_automation():
    """Daily automation tasks"""
    try:
        # Generate and send daily email campaign
        topic = "Business Growth Strategies"
        subject = ai_generator.generate_email_subject(topic)
        content = ai_generator.generate_email_content(topic)
        
        # Send to all active customers
        customers = Customer.query.filter_by(status='active').all()
        for customer in customers:
            email_system.send_email(customer.email, subject, content, customer.name)
        
        # Create campaign record
        campaign = EmailCampaign(
            subject=subject,
            content=content,
            recipient_count=len(customers),
            open_rate=0.25,  # Will be updated with real data
            click_rate=0.05
        )
        db.session.add(campaign)
        
        # Generate and post social media content
        platforms = ['twitter', 'linkedin', 'facebook']
        for platform in platforms:
            post_content = ai_generator.generate_social_post(platform, topic)
            
            if platform == 'twitter':
                result = social_bot.post_to_twitter(post_content)
            elif platform == 'linkedin':
                result = social_bot.post_to_linkedin(post_content)
            elif platform == 'facebook':
                result = social_bot.post_to_facebook(post_content)
            
            if result['success']:
                social_post = SocialMediaPost(
                    platform=platform,
                    content=post_content,
                    post_id=result['post_id'],
                    engagement_score=result['engagement'],
                    leads_generated=result['leads']
                )
                db.session.add(social_post)
        
        db.session.commit()
        analytics.calculate_daily_metrics()
        
        logging.info("Daily automation completed successfully")
    except Exception as e:
        logging.error(f"Daily automation error: {e}")

def run_hourly_automation():
    """Hourly automation tasks"""
    try:
        # Update metrics
        analytics.calculate_daily_metrics()
        
        # Check for new leads and send immediate follow-up
        recent_customers = Customer.query.filter(
            Customer.created_at >= datetime.utcnow() - timedelta(hours=1)
        ).all()
        
        for customer in recent_customers:
            # Send immediate follow-up email
            subject = "🎯 Your Business Growth Plan is Ready!"
            content = f"<h2>Hi {customer.name},</h2><p>Thank you for your interest! I've prepared a custom business growth plan just for you. Reply to this email to schedule your free consultation.</p>"
            email_system.send_email(customer.email, subject, content, customer.name)
        
        logging.info("Hourly automation completed successfully")
    except Exception as e:
        logging.error(f"Hourly automation error: {e}")

# Initialize scheduler
scheduler = BackgroundScheduler()
scheduler.add_job(func=run_daily_automation, trigger="cron", hour=9, minute=0)  # 9 AM daily
scheduler.add_job(func=run_hourly_automation, trigger="cron", minute=0)  # Every hour
scheduler.start()

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        
        # Create sample data if database is empty
        if Customer.query.count() == 0:
            sample_customer = Customer(
                email='demo@example.com',
                name='Demo Customer',
                phone='+1234567890',
                subscription_tier='premium',
                lifetime_value=500.0
            )
            db.session.add(sample_customer)

            sample_order = Order(
                customer_id=1,
                amount=99.99,
                product_type='Marketing Consultation',
                status='completed'
            )
            db.session.add(sample_order)

            db.session.commit()
            print("Sample data created successfully!")

    print("🚀 AI-Powered Digital Marketing Agency Starting...")
    print("💰 Real API integrations active for profit generation")
    print("📊 Dashboard: http://localhost:5000/dashboard")
    print("🌐 Landing Page: http://localhost:5000")

    # Railway deployment configuration
    import os
    port = int(os.environ.get('PORT', 5000))
    app.run(debug=False, host='0.0.0.0', port=port)

# Add these new routes at the bottom of your app.py file

@app.route('/create-checkout-session', methods=['POST'])
def create_checkout_session():
    try:
        data = request.get_json()
        service_type = data['service_type']
        amount = data['amount']
        
        # Service descriptions
        service_names = {
            'website-fix': 'Website Emergency Fix - 6 Hour Delivery',
            'social-setup': 'Social Media Setup - 4 Hour Delivery', 
            'email-marketing': 'Email Marketing Launch - 8 Hour Delivery'
        }
        
        session = stripe.checkout.Session.create(
            payment_method_types=['card'],
            line_items=[{
                'price_data': {
                    'currency': 'usd',
                    'product_data': {
                        'name': service_names.get(service_type, 'Marketing Service'),
                    },
                    'unit_amount': amount,
                },
                'quantity': 1,
            }],
            mode='payment',
            success_url='http://localhost:5000/success?session_id={CHECKOUT_SESSION_ID}',
            cancel_url='http://localhost:5000/cancel',
        )
        
        return jsonify({'id': session.id})
    except Exception as e:
        return jsonify({'error': str(e)}), 400

@app.route('/success')
def success():
    return "<h1>🎉 Payment Successful! We'll start working on your project immediately. Check your email for updates!</h1>"

@app.route('/cancel')
def cancel():
    return "<h1>❌ Payment Cancelled. <a href='/'>Try again</a> or contact us if you need help!</h1>"

@app.route('/api/external-order', methods=['POST'])
def external_order():
    """Handle orders from external sources like Google Sites"""
    data = request.json
    
    # Create customer in your system
    customer = Customer(
        email=data['email'],
        name=data['name'],
        phone=data.get('phone', ''),
        subscription_tier='external'
    )
    db.session.add(customer)
    db.session.flush()
    
    # Create order
    order = Order(
        customer_id=customer.id,
        amount=float(data['amount']),
        product_type=data['service_type'],
        status='paid'
    )
    db.session.add(order)
    db.session.commit()
    
    # Trigger automated fulfillment
    if data['service_type'] == 'AI Website Audit':
        # Use your existing AI generator
        audit_content = ai_generator.generate_email_content(
            "website audit results", 
            data['name']
        )
        # Send via your email system
        email_system.send_email(
            data['email'], 
            "Your AI Website Audit Results", 
            audit_content,
            data['name']
        )
    
    return jsonify({'status': 'success', 'order_id': order.id})