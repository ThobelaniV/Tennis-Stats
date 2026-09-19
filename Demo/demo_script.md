# MatchPoint Demo Script

This document contains the recommended order for demonstrating the MatchPoint application.

---

# 1. Login

Open MatchPoint.

Log in using the demo account.

Explain:

> MatchPoint provides individual coach accounts. Each coach can manage their own players, matches, opponents, notes, and training information.

Expected result:

- Login succeeds.
- The user is redirected to the Dashboard.
- Existing MatchPoint data loads.

---

# 2. Dashboard

Open the Dashboard.

Show the main statistics.

Examples include:

- Total Matches
- Win Rate
- Sets Won
- Recent Matches
- Performance Trends
- Key Statistics
- Court Surface Performance
- Upcoming Matches
- Training Focus

Explain:

> The Dashboard gives the coach a quick overview of player and match performance using information stored in MatchPoint.

---

# 3. Players

Open the Players page.

Show the existing players.

Select a player.

Show:

- Player name
- Age
- Handedness
- Sex
- Height
- Matches played
- Win rate
- Surface performance
- Recent matches
- Statistics

Explain:

> Coaches can maintain player profiles and review each player's historical match performance.

---

# 4. Opponents

Open the Opponents page.

Show existing opponents.

Show:

- Opponent name
- Handedness
- Notes
- Previous match history

Explain:

> Opponents are stored so that the same opponent can be reused in future matches and previous match history can be reviewed.

---

# 5. Create a New Match

Open the Matches page.

Click:

```text
New Match
```

Create the following match:

```text
Player: Ryan Carter
Opponent: Alex Morgan
Match Type: Singles
Court Surface: Hard
Best Of: 3
```

Start the match.

Expected result:

- The match is created successfully.
- The match is stored by the backend.
- The application opens the Live Match page.
- The match status changes to Live.

Explain:

> Once the match is created, MatchPoint can begin capturing point-by-point information for the match.

---

# 6. Live Match

The Live Match demonstration shows how a coach captures events while a tennis match is being played.

Before recording points, briefly show:

- Ryan Carter
- Alex Morgan
- Current set
- Current game score
- Serve controls
- Result controls
- Rally controls
- Record Point button
- Recent Points
- Match Statistics

Explain:

> MatchPoint is designed to allow a coach to capture a point quickly while still collecting enough information for detailed analytics after the match.

---

## Game 1

Ryan Carter is serving.

The game begins at:

```text
Ryan Carter: 0
Alex Morgan: 0
```

---

## Point 1 - Ace

Select:

```text
Serve: First Serve
Result: Ace
```

Click:

```text
Record Point
```

Say:

> Ryan starts the match with a first-serve Ace.

Expected score:

```text
Ryan Carter: 15
Alex Morgan: 0
```

Show that:

- The scoreboard updates.
- The Ace appears in Recent Points.
- The Ace statistic increases.

---

## Point 2 - Short Rally Won

Select:

```text
Serve: First Serve
Result: In
Rally Outcome: Won
Rally Length: 3
```

Click:

```text
Record Point
```

Say:

> Ryan wins the second point after a short three-shot rally.

Expected score:

```text
Ryan Carter: 30
Alex Morgan: 0
```

Explain:

> MatchPoint records both the outcome of the rally and its length. This information is later used to analyse performance across different rally lengths.

---

## Point 3 - Rally Lost

Select:

```text
Serve: First Serve
Result: In
Rally Outcome: Lost
Rally Length: 6
```

Click:

```text
Record Point
```

Say:

> Alex wins the next point after a six-shot rally.

Expected score:

```text
Ryan Carter: 30
Alex Morgan: 15
```

Show that Alex's score increases.

---

## Point 4 - Double Fault

Select:

```text
Serve: Second Serve
Result: Double Fault
```

Click:

```text
Record Point
```

Say:

> Ryan double faults, which gives the point to Alex.

Expected score:

```text
Ryan Carter: 30
Alex Morgan: 30
```

Show that:

- Alex receives the point.
- The Double Fault statistic increases.
- The point appears in Recent Points.

Explain:

> MatchPoint validates serve information before saving the point. A double fault is recorded as a second-serve result.

---

## Point 5 - Rally Won

Select:

```text
Serve: First Serve
Result: In
Rally Outcome: Won
Rally Length: 5
```

Click:

```text
Record Point
```

Say:

> Ryan wins a five-shot rally and moves to forty.

Expected score:

```text
Ryan Carter: 40
Alex Morgan: 30
```

---

## Point 6 - Ace and Game

Select:

```text
Serve: First Serve
Result: Ace
```

Click:

```text
Record Point
```

Say:

> Ryan finishes the game with another Ace.

Expected result:

```text
Game: Ryan Carter

Set Score:
Ryan Carter: 1
Alex Morgan: 0
```

The point score should reset to:

```text
0 - 0
```

Explain:

> MatchPoint automatically applies tennis scoring rules. Once Ryan wins the game, the point score resets and the game is added to the current set.

---

# Game 2

Continue the demonstration with a second game.

---

## Point 1 - Long Rally Lost

Select:

```text
Serve: First Serve
Result: In
Rally Outcome: Lost
Rally Length: 8
```

Click:

```text
Record Point
```

Say:

> Ryan loses a longer eight-shot rally.

Expected score:

```text
Ryan Carter: 0
Alex Morgan: 15
```

---

## Point 2 - Short Rally Won

Select:

```text
Serve: First Serve
Result: In
Rally Outcome: Won
Rally Length: 2
```

Click:

```text
Record Point
```

Say:

> Ryan responds by winning a short two-shot rally.

Expected score:

```text
Ryan Carter: 15
Alex Morgan: 15
```

---

## Point 3 - Ace

Select:

```text
Serve: First Serve
Result: Ace
```

Click:

```text
Record Point
```

Say:

> Ryan records another Ace.

Expected score:

```text
Ryan Carter: 30
Alex Morgan: 15
```

---

## Point 4 - Double Fault

Select:

```text
Serve: Second Serve
Result: Double Fault
```

Click:

```text
Record Point
```

Say:

> A second double fault gives Alex the next point.

Expected score:

```text
Ryan Carter: 30
Alex Morgan: 30
```

---

## Point 5 - Long Rally Lost

Select:

```text
Serve: First Serve
Result: In
Rally Outcome: Lost
Rally Length: 7
```

Click:

```text
Record Point
```

Say:

> Alex wins another longer rally and moves to forty.

Expected score:

```text
Ryan Carter: 30
Alex Morgan: 40
```

---

## Point 6 - Game to Alex

Select:

```text
Serve: First Serve
Result: In
Rally Outcome: Lost
Rally Length: 4
```

Click:

```text
Record Point
```

Say:

> Alex wins the point and takes the second game.

Expected set score:

```text
Ryan Carter: 1
Alex Morgan: 1
```

The point score should reset to:

```text
0 - 0
```

---

# 6.1 Show Recent Points

After the two games, show the Recent Points section.

Point out examples such as:

```text
Ace
Rally Won - 3 shots
Rally Lost - 6 shots
Double Fault
Rally Won - 5 shots
Ace
Rally Lost - 8 shots
```

Explain:

> The Recent Points section allows the coach to review the events that have occurred during the match.

---

# 6.2 Show Live Statistics

Show the Match Statistics section.

Point out:

- Aces
- Double Faults
- First Serve Percentage
- First Serve Points Won
- Second Serve Points Won
- Rally Win Percentage
- Average Rally Length

Explain:

> These statistics are calculated from the point-by-point information being captured during the match.

---

# 6.3 Explain Point Persistence

Explain what happens when Record Point is pressed:

```text
Coach records point
        ↓
React frontend
        ↓
FastAPI backend
        ↓
Point validation
        ↓
PostgreSQL database
        ↓
Successful response
        ↓
Scoreboard updates
```

Say:

> MatchPoint saves the point through the backend before confirming it in the user interface. This helps ensure that the displayed score remains consistent with the data stored in the database.

---

# 6.4 Demonstrate Persistence

Refresh the browser.

Confirm that:

- The match still exists.
- The recorded points still exist.
- The set score is preserved.
- Recent Points are still available.
- Match statistics can still be calculated.

Say:

> Refreshing the application does not remove the match information because the point data is persisted in PostgreSQL rather than being stored only in the browser.

---

# 6.5 Finish the Live Match Demonstration

Say:

> This demonstrates the main MatchPoint live-match workflow. A coach can capture serves, Aces, double faults, rally outcomes and rally lengths while MatchPoint maintains the tennis score and stores the information for later analysis.

Move to the Match Details or Analytics page.

Say:

> The information captured during the live match becomes the source for MatchPoint's match and player analytics.

---

# 7. Match Details

Open the Match Details page.

Show:

- Player
- Opponent
- Match type
- Court surface
- Match status
- Score
- Point history
- Serve statistics
- Rally statistics

Explain:

> The Match Details page allows the coach to review the information captured during the match.

---

# 8. Analytics

Open the Analytics page.

Use one of the prepared completed matches so that enough historical information is available.

Show:

- Matches Played
- Win Rate
- First Serve Percentage
- Aces per Match
- Double Faults
- Win Rate Trend
- Match Outcomes
- Court Surface Performance
- Rally Analysis
- Point Outcomes
- Recent Matches

Explain:

> MatchPoint converts the captured match data into performance statistics that can help coaches identify strengths, weaknesses and trends.

---

# 9. Player Comparison

Open Player Comparison.

Select two players.

Example:

```text
Player A: Ryan Carter
Player B: Ella Martinez
```

Show:

- Player statistics
- Head-to-head information
- Serve performance
- Rally performance
- Performance profile
- Performance evolution
- Recent matches

Explain:

> Player Comparison allows the coach to compare the performance of different players using their historical MatchPoint data.

---

# 10. Coach Notes

Open Coach Notes.

Show an existing note or create a new note.

Example:

```text
Player: Ryan Carter
Category: Serve

Note:
Improve second-serve consistency under pressure.
```

Save the note.

Explain:

> Coach Notes allow observations made during or after matches to be stored alongside player and match information.

---

# 11. Training Focus

Open Training Focus.

Show an existing training-focus item.

Example:

```text
Player: Ryan Carter

Title:
Second Serve

Description:
Reduce double faults and improve second-serve placement.
```

Explain:

> Training Focus allows the coach to turn observations and statistics into specific development objectives for a player.

---

# 12. Persistence

Refresh the application.

Confirm that:

- Players remain available.
- Matches remain available.
- Recorded points remain available.
- Opponents remain available.
- Coach notes remain available.
- Training focus items remain available.

Explain:

> MatchPoint persists application information through the FastAPI backend and PostgreSQL database, so the coach's information remains available between sessions.

---

# 13. Testing

Briefly show the backend unit-test results.

Explain:

> Unit tests were used to verify important backend behaviour such as point creation, validation, match ownership, completed-match restrictions and invalid point handling.

Show the line-coverage result.

```text
Current Line Coverage: 82%
```

Explain:

> Line coverage was measured to determine how much of the backend code was executed by the automated tests.

---

# 14. Authentication and Security

Explain:

> MatchPoint uses authenticated coach accounts and protects backend resources so that coaches can only access data belonging to their own account.

Mention:

- JWT authentication
- Protected API endpoints
- User ownership checks
- Password protection
- Environment variables for sensitive configuration

---

# 15. Logout

Log out of MatchPoint.

Expected result:

- The authenticated session ends.
- The Login page is displayed.
- Protected MatchPoint functionality is no longer accessible.

Explain:

> Logging out ends the authenticated session and prevents access to protected application functionality until the coach logs in again.

---

# End of Demo

Finish with:

> MatchPoint provides coaches with a complete workflow for managing players, capturing live tennis matches, analysing performance, comparing players and turning match information into coaching notes and training objectives.

The demonstrated workflow is:

```text
Login
  ↓
Dashboard
  ↓
Players & Opponents
  ↓
Create Match
  ↓
Live Match
  ↓
Record Points
  ↓
Match Analytics
  ↓
Player Comparison
  ↓
Coach Notes
  ↓
Training Focus
```