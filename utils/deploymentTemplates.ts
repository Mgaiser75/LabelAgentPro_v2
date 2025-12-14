export const dockerComposeTemplate = `version: '3.8'

services:
  # 1. Main API Service
  api:
    build: .
    command: uvicorn main:app --host 0.0.0.0 --port 8000
    volumes:
      - .:/app
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://user:password@db:5432/autolabel
      - REDIS_URL=redis://redis:6379/0
      - GEMINI_API_KEY=\${GEMINI_API_KEY}
    depends_on:
      - db
      - redis

  # 2. Background Worker (LangGraph Agents)
  worker:
    build: .
    command: celery -A worker.celery_app worker --loglevel=info
    environment:
      - DATABASE_URL=postgresql://user:password@db:5432/autolabel
      - GEMINI_API_KEY=\${GEMINI_API_KEY}
    depends_on:
      - db
      - redis

  # 3. Label Studio (UI for Human-in-the-Loop)
  label-studio:
    image: heartexlabs/label-studio:latest
    ports:
      - "8080:8080"
    volumes:
      - ./label-studio-data:/label-studio/data
    command: label-studio start --username admin@agency.com --password secret

  # 4. Database
  db:
    image: postgres:15
    volumes:
      - postgres_data:/var/lib/postgresql/data
    environment:
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=password
      - POSTGRES_DB=autolabel

  # 5. Message Broker
  redis:
    image: redis:7

volumes:
  postgres_data:
  label-studio-data:
`;

export const backendMainTemplate = `from fastapi import FastAPI, HTTPException, Depends
from pydantic import BaseModel
from typing import List, Optional
import os
from enum import Enum

app = FastAPI(title="AutoLabel AI Agency API")

# --- Data Models ---

class TaskStatus(str, Enum):
    PENDING = "PENDING"
    PRE_LABELED = "PRE_LABELED"
    REVIEWED = "REVIEWED"

class LabelingTask(BaseModel):
    id: str
    content: str
    project_id: str
    status: TaskStatus
    predicted_label: Optional[str] = None
    confidence_score: Optional[float] = None
    human_label: Optional[str] = None

# --- Routes ---

@app.post("/tasks/ingest", response_model=dict)
async def ingest_data(tasks: List[LabelingTask]):
    """
    1. INTAKE AGENT: Validates schema and deduplicates.
    """
    # Logic to deduplicate and save to DB
    return {"status": "ingested", "count": len(tasks)}

@app.post("/tasks/{task_id}/route")
async def route_task(task_id: str):
    """
    2. ROUTING AGENT: Decides if task needs expert review or can be auto-approved.
    """
    # Logic to fetch task and check confidence threshold
    # if confidence > 0.95: auto_approve()
    # else: send_to_label_studio()
    return {"routed_to": "human_review_queue"}

@app.get("/export/{project_id}")
async def export_dataset(project_id: str, format: str = "jsonl"):
    """
    6. EXPORT AGENT: Generates final clean dataset.
    """
    return {"url": f"https://s3.bucket/exports/{project_id}.{format}"}
`;

export const langGraphAgentTemplate = `import os
from langgraph.graph import StateGraph, END
from typing import TypedDict, Annotated
import operator

# State Definition
class AgentState(TypedDict):
    task_id: str
    content: str
    label: str
    confidence: float
    needs_review: bool

# Nodes (Agents)

def pre_label_agent(state: AgentState):
    """Call Gemini 2.5 Flash to guess label"""
    # ... Gemini API call ...
    return {"label": "Positive", "confidence": 0.92}

def quality_check_agent(state: AgentState):
    """Routing logic based on confidence"""
    if state['confidence'] < 0.85:
        return {"needs_review": True}
    return {"needs_review": False}

# Workflow Definition

workflow = StateGraph(AgentState)

workflow.add_node("pre_label", pre_label_agent)
workflow.add_node("qa_check", quality_check_agent)

workflow.set_entry_point("pre_label")
workflow.add_edge("pre_label", "qa_check")

# Conditional Edge
def route_next(state):
    if state['needs_review']:
        return "human_queue"
    return END

workflow.add_conditional_edges(
    "qa_check",
    route_next,
    {
        "human_queue": END, # In a real system, this pushes to Label Studio
        END: END
    }
)

app = workflow.compile()
`;

export const browserAgentTemplate = `
# backend/acquisition_agent.py
# REQUIRES: pip install browser-use langchain-google-genai playwright

from langchain_google_genai import ChatGoogleGenerativeAI
from browser_use import Agent
import asyncio
import os

# 1. Initialize Gemini Model
llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    google_api_key=os.getenv("GEMINI_API_KEY")
)

# 2. Define the Acquisition Task
# This instructs the autonomous browser to find high-quality labeling work.
# It focuses on Tier 1 sources like Surge AI and Scale AI.
TASK_PROMPT = """
Perform the following sequence to find data labeling work:

1. Navigate to 'https://www.surgehq.ai/careers'.
   - Search for roles containing "Data Labeler", "RLHF", "AI Tutor", or "Evaluator".
   - Extract the Job Title and Application Link for any matches.

2. Navigate to 'https://scale.com/careers'.
   - Look for "Generative AI Data Expert" or "Annotation" roles.
   - Extract the Job Title and Link.

3. Navigate to 'https://www.upwork.com/nx/search/jobs/'.
   - Search for "LLM Evaluation" and "RLHF".
   - Filter for "Payment Verified" and "Intermediate" or "Expert" experience level.
   - Extract the top 3 newest results with their budget.

Return the findings as a JSON list.
"""

async def run_acquisition_agent():
    print("🚀 Launching Autonomous Browser Agent...")
    
    agent = Agent(
        task=TASK_PROMPT,
        llm=llm,
        # 'headless': False allows you to watch the agent work locally
        # Set to True for server deployment
        headless=True, 
    )

    result = await agent.run()
    print("✅ Acquisition Complete. Findings:")
    print(result)
    
    # In production, save 'result' to your PostgreSQL 'leads' table.

if __name__ == "__main__":
    asyncio.run(run_acquisition_agent())
`;

export const autoApplyAgentTemplate = `
# backend/apply_agent.py
# ⚠️ CAUTION: Automated applying may violate some TOS. Use responsibly.
# REQUIRES: pip install browser-use langchain-google-genai playwright

from langchain_google_genai import ChatGoogleGenerativeAI
from browser_use import Agent
import asyncio
import os

# Your Profile Data (Ideally loaded from secure env or DB)
PROFILE = {
    "first_name": "Alex",
    "last_name": "Rivera",
    "email": "alex.rivera@example.com",
    "phone": "555-0123",
    "linkedin": "linkedin.com/in/alexrivera",
    # "resume_path": "/path/to/resume.pdf" # Requires file handling setup
}

llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    google_api_key=os.getenv("GEMINI_API_KEY")
)

async def auto_apply(job_url: str):
    print(f"🤖 Agent initializing application for: {job_url}")
    
    # Define the complex task of applying
    # Gemini 2.5 Flash is excellent at understanding DOM structures of forms.
    apply_task = f"""
    1. Go to '{job_url}'.
    2. Look for an 'Apply' or 'Apply Now' button. If found, click it.
    3. If a form appears, intelligently map these values to the input fields:
       - Name/First Name: {PROFILE['first_name']}
       - Last Name: {PROFILE['last_name']}
       - Email: {PROFILE['email']}
       - Phone: {PROFILE['phone']}
       - LinkedIn/Website: {PROFILE['linkedin']}
       
    4. If there are questions like "Are you authorized to work?", answer "Yes".
    5. If there is a file upload for Resume/CV, stop and print "RESUME_UPLOAD_NEEDED" and terminate, 
       unless you are configured to handle file dialogs.
       
    6. Do NOT click final submit yet. Just fill the fields.
    """

    agent = Agent(
        task=apply_task,
        llm=llm,
        headless=False # Set to False to watch the browser fill the form!
    )

    await agent.run()

if __name__ == "__main__":
    # Example usage
    target_url = input("Enter Job URL to apply to: ")
    asyncio.run(auto_apply(target_url))
`;

export const langGraphApplyAgentTemplate = `# backend/langgraph_apply.py
# Advanced Semi-Autonomous Application Agent with Human-in-the-Loop
# REQUIRES: pip install langgraph langchain-google-genai browser-use

from typing import TypedDict, Annotated, Optional
from langgraph.graph import StateGraph, END
from langgraph.checkpoint.memory import MemorySaver
from langchain_google_genai import ChatGoogleGenerativeAI
from browser_use import Agent
import os

# --- Configuration ---
PROFILE = {
    "full_name": "Alex Rivera",
    "email": "alex@example.com",
    "phone": "555-0199",
    "linkedin": "linkedin.com/in/alex",
    "portfolio": "alex.ai-worker.com",
    "resume_summary": "Expert HITL Labeler with 3 years experience in RLHF."
}

# --- State Definition ---
class ApplicationState(TypedDict):
    job_url: str
    form_fields_found: list[str]
    planned_actions: list[str]  # e.g., ["Fill Name", "Upload Resume"]
    user_approved: bool
    final_status: str

# --- Nodes ---

async def analyze_page(state: ApplicationState):
    """
    Browser-Use Agent visits page, identifies form fields, 
    and creates a plan without filling anything yet.
    """
    print(f"🔍 Analyzing {state['job_url']}...")
    
    llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash")
    
    analysis_task = f"""
    Go to {state['job_url']}.
    1. Check if there is an application form on this page or a button to open one.
    2. Identify all input fields (Name, Email, Resume Upload, Cover Letter).
    3. Return a summary of the fields found. DO NOT fill them yet.
    """
    
    # Note: In a real implementation, you'd extract the agent's observation.
    # We simulate the output for this template.
    found_fields = ["Full Name", "Email", "Phone", "Resume", "LinkedIn"]
    
    return {
        "form_fields_found": found_fields,
        "planned_actions": [f"Fill {f} with profile data" for f in found_fields] + ["Click Submit"]
    }

def human_approval(state: ApplicationState):
    """
    This node doesn't do work; it just acts as a pause point
    before the 'execute_application' node.
    """
    print("\\n🛑 WAITING FOR HUMAN APPROVAL")
    print(f"Plan: {state['planned_actions']}")
    
    # In a web app, this input would come via API. 
    # For CLI testing, we use input().
    approval = input("Type 'yes' to proceed with application, 'no' to abort: ")
    
    return {"user_approved": (approval.lower() == 'yes')}

async def execute_application(state: ApplicationState):
    """
    If approved, the Browser Agent actually fills the form.
    """
    if not state['user_approved']:
        return {"final_status": "ABORTED_BY_USER"}
        
    print("🚀 Executing Application Plan...")
    
    llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash")
    
    execution_task = f"""
    Go to {state['job_url']}.
    Fill the following fields using this profile: {PROFILE}
    
    Fields to fill: {state['form_fields_found']}
    
    Finally, click the Submit Application button.
    """
    
    # agent = Agent(task=execution_task, llm=llm)
    # await agent.run()
    
    return {"final_status": "SUBMITTED"}

# --- Graph Construction ---

workflow = StateGraph(ApplicationState)

workflow.add_node("analyzer", analyze_page)
workflow.add_node("human_review", human_approval)
workflow.add_node("executor", execute_application)

workflow.set_entry_point("analyzer")

workflow.add_edge("analyzer", "human_review")

def check_approval(state):
    if state['user_approved']:
        return "executor"
    return END

workflow.add_conditional_edges(
    "human_review",
    check_approval,
    {
        "executor": "executor",
        END: END
    }
)

workflow.add_edge("executor", END)

# Compile with memory for state persistence (essential for HITL)
memory = MemorySaver()
app = workflow.compile(checkpointer=memory)

# --- Example Usage ---
# import asyncio
# initial_state = {"job_url": "https://jobs.lever.co/example/123", "user_approved": False}
# config = {"configurable": {"thread_id": "application_1"}}
# 
# for event in app.stream(initial_state, config=config):
#     pass # The loop will pause at 'human_review' if properly configured with interrupt_before
`;
