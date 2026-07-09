import os
import glob

base_agent_path = "c:/Users/Arun Panchal/Desktop/VentureOS/ventureOS-backend/agents/base_agent.py"

with open(base_agent_path, "r", encoding="utf-8") as f:
    base_agent_content = f.read()

realism_method = '''
    def _realism_context(self, stage: str, budget: float) -> str:
        if stage == "student":
            return """
      FOUNDER CONTEXT — STUDENT / HOBBYIST:
      This person is a student or first-time founder with no revenue,
      no team, and limited budget. Calibrate ALL outputs to this reality:
      - TAM focus: niche, local, or community-level market first
      - SAM: what one person can realistically reach in year 1
      - SOM: first 100-500 users, not millions
      - Build cost: solo developer or 2-person team, mostly free/cheap tools
      - Monthly burn: $500–$5,000/month max (hosting, tools, marketing)
      - Team: 1-3 people, mostly co-founders, no big hires yet
      - MVP timeline: 4–8 weeks, not 6 months
      - Risk focus: execution risk, not regulatory or enterprise risk
      - Tone: encouraging, practical, achievable
      - Funding: bootstrapped, friends & family, or micro-grants ($5K–$50K)
      DO NOT suggest enterprise sales, Fortune 500 clients, or 
      $1M+ funding rounds as near-term targets.
      """
        elif stage == "early_startup":
            return """
      FOUNDER CONTEXT — EARLY STARTUP (pre-seed):
      This is an early-stage startup with an idea or MVP, 
      0-10 early users, no significant revenue yet.
      - TAM: realistic addressable market, not the entire global industry
      - SAM: what a small team can reach in 2-3 years
      - SOM: first 1,000–10,000 users or $10K–$100K ARR in year 1
      - Build cost: small dev team (2-4 people), lean stack
      - Monthly burn: $5,000–$50,000/month
      - Team: 3-8 people, first key hires only
      - MVP timeline: 6–12 weeks
      - Funding: pre-seed $50K–$500K range
      DO NOT suggest Series A metrics or $10M+ valuations 
      as immediate next steps.
      """
        else:
            return ""  # growth stage — keep current behavior
'''

if "def _realism_context" not in base_agent_content:
    # insert it after `name: str = "BaseAgent"`
    target = 'name: str = "BaseAgent"\n'
    base_agent_content = base_agent_content.replace(target, target + realism_method)
    with open(base_agent_path, "w", encoding="utf-8") as f:
        f.write(base_agent_content)

agent_guardrails = {
    "market_analysis.py": """
GUARDRAIL: If founder_stage is student, TAM must not exceed $500M. 
SAM must not exceed $50M. SOM must not exceed $2M. 
If your research suggests a larger market, zoom into the 
specific niche this student can actually target first.""",
    "burn_rate.py": """
GUARDRAIL: 
- student stage: monthly burn $300–$3,000. Runway minimum 12 months.
- early_startup stage: monthly burn $3,000–$40,000. Runway 8–18 months.
Break down costs realistically: hosting ($20–$200), 
tools/SaaS ($100–$500), marketing ($200–$2,000), 
contractor help ($500–$5,000). No office rent unless asked.""",
    "feasibility.py": """
GUARDRAIL:
- student stage: build cost $0–$5,000. Use free tiers of everything.
  Tech stack must prioritize free/cheap: Vercel, Supabase, Railway.
  Timeline: 4–8 weeks for MVP.
- early_startup stage: build cost $5,000–$50,000. 
  Timeline: 6–14 weeks for MVP.""",
    "team_recommender.py": """
GUARDRAIL:
- student stage: recommend 1-2 co-founders only. No paid hires in 
  month 1. First paid hire (part-time contractor) at month 3 earliest.
  Salary ranges: co-founder equity only, contractor $500–$2,000/month.
- early_startup stage: first 3-5 hires only. No C-suite titles yet.
  Salary ranges: $3,000–$8,000/month for early hires in emerging markets,
  $6,000–$15,000 in US/EU markets.""",
    "investment_planner.py": """
GUARDRAIL: Total budget passed in is the REAL budget. 
Never suggest spending more than what is provided.
- student stage: prioritize Product (50%), Marketing (20%), 
  Tools (20%), Legal (10%). No office, no PR agencies.
- early_startup stage: Product (40%), Team (25%), 
  Marketing (20%), Legal (10%), Ops (5%).""",
    "pitch_coach.py": """
GUARDRAIL: Pitch must be calibrated for the founder's stage.
- student stage: pitch for hackathons, university grants, 
  angel investors, and accelerator programs (YC, Antler, campus funds).
  Ask slide should target $10K–$100K, not millions.
- early_startup stage: pitch for pre-seed angels and micro-VCs.
  Ask slide should target $50K–$500K.""",
    "mvp_planner.py": """
GUARDRAIL:
- student stage: MVP must be achievable by 1-2 people in 4-6 weeks.
  No tasks requiring paid engineers or agencies. 
  Use no-code/low-code where possible (Bubble, Webflow, Glide).
- early_startup stage: MVP in 6-10 weeks with a team of 2-4.
  Tasks must be specific and executable, not vague strategy.""",
    "risk_agent.py": """
GUARDRAIL: Focus on risks that are REAL at this stage.
- student stage top risks: building something nobody wants, 
  running out of motivation, co-founder conflict, 
  academic commitments vs startup time. 
  NOT: regulatory fines, enterprise contract risk, IP litigation.
- early_startup stage top risks: PMF not found, burn too fast,
  wrong first hire, competitor copying idea.""",
    "research_agent.py": """
GUARDRAIL: Include at least 1-2 SMALL or INDIE competitors, 
not just the top enterprise players. Students need to know 
who else is building the same thing at their level, not just 
that Salesforce exists. Threat level of big players should be 
marked as LOW for early stage (they won't notice a student project).""",
    "priority_ranker.py": """
GUARDRAIL: 
- student stage CRITICAL priorities must only be: 
  talk to 10 potential users, build a waitlist, 
  make a prototype (even Figma counts), find a co-founder.
  NOT: hire a team, raise funding, file patents.
- Rank 'raise funding' as MEDIUM or LOW until 
  basic validation is done."""
}

realism_call = "{self._realism_context(context.get('founder_stage', 'early_startup'), context.get('budget', 50000))}"

for filename, guardrail in agent_guardrails.items():
    filepath = os.path.join("c:/Users/Arun Panchal/Desktop/VentureOS/ventureOS-backend/agents", filename)
    if not os.path.exists(filepath):
        print(f"Not found: {filepath}")
        continue
        
    with open(filepath, "r", encoding="utf-8") as f:
        content = f.read()
        
    if realism_call in content:
        continue # Already processed
        
    # Replace `prompt = f"""\n` or `prompt = f"""`
    if 'prompt = f"""' in content:
        content = content.replace('prompt = f"""', f'prompt = f"""\\n{realism_call}\\n', 1)
        
        # Now find the last """ of the prompt block
        # It usually comes right before `data = await self._call_gemini`
        # Let's use regex to find the closing """ of the prompt string
        import re
        # Find the assignment: prompt = f"""..."""
        pattern = r'(prompt\s*=\s*f"""(.*?)""")'
        match = re.search(pattern, content, re.DOTALL)
        if match:
            full_prompt = match.group(1)
            inner_content = match.group(2)
            new_prompt = f'prompt = f"""{inner_content}\n{guardrail}\n"""'
            content = content.replace(full_prompt, new_prompt)
            with open(filepath, "w", encoding="utf-8") as f:
                f.write(content)
        else:
            print(f"Could not regex match prompt in {filename}")
    else:
        print(f"Could not find prompt in {filename}")
