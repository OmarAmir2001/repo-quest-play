/* A data project. Quest.project(...): tasks for the guided way, goals for the way without help.
   check: Python that raises AssertionError("what is wrong"). It sees the variables of the player's notebook. */
(function () {
  const CSV = `ride_id,zone,hour,km,minutes
120,Nasr City,8,12.2,61
255,Giza,8,5.5,33
107, Zamalek,15,12.9,59
199,Dokki,13,7.8,30
131, Zamalek,12,5.2,28
31,Zamalek,10,13.0,62
114,Giza,8,5.5,32
81,Dokki,8,9.0,53
190,Zamalek,9,8.7,53
277,Nasr City,8,14.5,71
203,Zamalek,20,9.0,38
172,Maadi,7,6.5,25
127,Giza,17,15.3,84
124,Dokki,13,17.8,74
19,6 OCTOBER,8,14.0,45
57,Maadi,15,0,18
144,Giza,20,12.7,49
212,Giza,7,10.1,46
40,Dokki,8,17.7,101
295,Dokki,17,7.9,50
197,Maadi,8,12.7,52
132,Maadi,8,1.0,8
220,Giza,18,6.0,36
223,Maadi,18,16.1,72
5,Zamalek,8,17.1,99
219,6 October,12,13.2,34
71,Giza,7,14.6,59
105,Nasr City,20,16.5,62
269,Giza,12,9.7,42
215,Dokki,7,17.3,74
205,6 October,8,17.0 km,59
78,Zamalek,8,10.0,60
271,Zamalek,18,11.5,70
16,Nasr City,10,11.4,43
259,6 October,18,-1,15
287,6 October,18,16.5,60
156,6 October,9,2.3,8
254,Maadi,8,17.7,76
146,Giza,8,11.8,63
175,Maadi,12,2.1,7
47,Giza,8,2.7 km,17
275,6 october,12,4.1,13
218,Maadi,9,9.4 km,45
248,Nasr City,8,16.8,85
264,Zamalek,16,4.9,29
43,Maadi,17,1.4 km,12
272,DOKKI,7,4.5,24
10,6 October,9,7.3,30
188,6 October,13,3.0 km,14
93,Dokki,17,6.1,40
189,6 october,8,2.3 km,7
156,6 October,9,2.3,8
3,Zamalek,9,1.6,12
80,Giza,18,14.6,78
59,MAADI,12,2.4,13
58,Nasr City,18,16.9,78
108,6 October,8,8.2,31
222,Dokki,9,8.9,52
70,Dokki,16,-5,47
35,Giza,8,8.1 km,43
157,Dokki,12,5.3 km,25
88,Zamalek,18,9.1,53
265,Giza,17,8.9,49
195,Nasr City,13,13.7,52
49,Dokki,16,7.1,31
198,Dokki,8,5.6,34
65,Maadi,8,14.6,65
168,giza,18,7.2,38
115,Dokki,9,16.8,94
39,Nasr City,13,7.7,28
27,Nasr City,7,4.7,19
48,6 October,8,9.8,37
227,Zamalek,8,8.1 km,50
196,Giza,15,5.7,27
257,Dokki,9,3.3,18
51,Giza,18,15.4,77
167,Maadi,12,3.3,15
278,Zamalek,8,12.1,72
46,Nasr City,15,9.2,39
246,DOKKI,8,9.1,53
268,Zamalek,20,10.9,50
72,6 October,22,3.4,11
102, Giza,8,17.7,92
173,Maadi,20,7.8,29
148,6 October,16,12.6,33
15,Giza,17,6.1,33
115,Dokki,9,16.8,94
164, Zamalek,15,17.9,80
284,Nasr City,8,14.9,74
143,zamalek,8,16.5,98
214,Nasr City,16,5.0,18
110,Giza,17,15.6,80
21,Zamalek,15,10.9 km,46
118,Giza,7,1.3,3
169,Nasr City,22,15.9,58
249,Dokki,7,14.6,63
117,6 October,8,5.6,24
149,Nasr City,10,1.1,9
211,Zamalek,17,4.3,28
24,6 October,20,8.6,27
166,GIZA,8,13.7,73
104,Dokki,10,13.8,61
140,Maadi,18,11.5,48
63,Giza,22,7.6,32
45,Maadi,17,7.2,36
113,Maadi,17,3.2,15
126,Maadi,13,3.8,17
97,Dokki,17,15.2,88
279,Nasr City,18,5.6,33
276,Nasr City,16,9.2,37
298,6 October,20,16.3,44
251,Maadi,15,7.2 km,26
293,6 October,13,2.5,9
69,Zamalek,20,11.1,46
230,Dokki,8,12.1,71
181,6 October,13,16.5,46
105,Nasr City,20,16.5,62
135,MAADI,20,2.5,11
209,Dokki,17,5.3,31
133,Nasr City,8,9.1,45
111,Giza,10,15.7,61
92,6 October,9,8.3 km,32
241,Giza,18,16.6,88
141,dokki,7,15.0,64
244,Maadi,10,1.1,4
187,6 October,10,7.9,23
91,Nasr City,8,8.1,40
274,Giza,20,6.6,28
182,6 October,8,1.8,9
151,6 October,16,2.1,9
201,6 October,18,16.2,54
236,Nasr City,8,1.8,9
106,Dokki,16,16.6,70
210,Giza,8,2.2,13
155,Nasr City,22,12.6,48
286,Giza,7,10.4,43
129,Maadi,7,8.8,32
83,zamalek,15,14.3,66
95,Dokki,10,16.0,70
289,Dokki,12,5.8,23
280,Nasr City,7,6.3,25
66,Nasr City,18,17.1 km,83
290,Giza,13,9.3,38
268,Zamalek,20,10.9,50
225,Nasr City,13,16.5 km,64
109,Giza,10,17.0,65
87, Zamalek,17,9.7,58
285,nasr city,17,16.0,77
234,giza,16,17.4 km,70
184,Maadi,15,1.8 km,6
153,6 October,18,4.5,18
34,Zamalek,8,0,38
26,Maadi,8,11.4,54
123,Dokki,12,4.4,24
74, Zamalek,9,14.0,84
292,Nasr City,12,1.9,8
158,Zamalek,8,1.2 km,9
188,6 October,13,3.0 km,14
200,Giza,8,1.5 km,13
161,Zamalek,10,8.9 km,40
53,Zamalek,18,9.5,56
64,Dokki,13,14.4,61
185,ZAMALEK,8,3.9,25
99,Dokki,12,6.4,30
170,NASR CITY,17,8.7,45
137,Dokki,8,11.0,61
221,Zamalek,8,4.5 km,31
94,6 october,17,12.2,46
152,Giza,20,5.5,23
17,Giza,8,9.7,54
12,6 October,16,8.3 km,24
18,Nasr City,13,1.7,12
177,Maadi,20,1.8,13
243,Maadi,17,1.7 km,11
233,Giza,7,2.3,15
36,Dokki,18,15.6,91
11,Zamalek,18,2.1,17
204,Dokki,8,3.6,25
244,Maadi,10,1.1,4
300,Maadi,8,7.6,34
37,Zamalek,17,12.5,79
89,Dokki,18,9.9,62
263,Zamalek,9,6.5,35
194,Giza,18,0,87
28,Nasr City,13,16.6 km,65
55,Nasr City,18,14.7 km,73
238,Maadi,18,16.2,69
9,Maadi,16,14.9,50
38,6 October,18,10.5,40
262,Dokki,10,16.0 km,70
145,6 October,17,17.3,59
256,Nasr City,18,17.5,86
150,Zamalek,22,10.1,43
160,6 October,15,5.9,15
281,Zamalek,22,7.1,30
55,Nasr City,18,14.7 km,73
79,Zamalek,16,1.3,8
147,Giza,13,15.2,58
60,Maadi,9,9.2,43
186,Maadi,18,13.6,60
240,Giza,13,1.6,7
282,Maadi,17,4.4 km,24
2,Giza,12,10.9 km,46
179,Dokki,10,8.4,37
183,6 October,13,8.7,25
207, Giza,7,14.3,58
121,6 October,13,12.2 km,29
138,6 October,22,13.2,35
171,Maadi,18,3.4,17
250,Dokki,17,5.0,27
162,Zamalek,9,6.3,40
98,Zamalek,13,6.8,35
62,6 October,8,15.2,52
270,6 October,7,2.8,13
294,Dokki,17,14.4,79
100,Zamalek,15,-1,39
155,Nasr City,22,12.6,48
84,Dokki,9,5.7,37
252,Dokki,13,-1,59
41,Nasr City,8,2.9 km,17
52,Maadi,18,4.8,23
191, Maadi,18,8.6,40
216,Giza,9,9.5 km,50
61,Zamalek,20,1.0,10
67,6 October,8,3.9 km,18
44,Dokki,17,5.3,31
267,MAADI,7,15.9,52
130, Maadi,12,17.4,58
226,Nasr City,7,4.6,21
22,Maadi,15,12.8,44
56,6 October,7,17.8,49
296,dokki,17,4.7,26
165,Nasr City,9,16.6,82
76,6 October,12,16.3,42
247,Nasr City,18,7.6,39
258,dokki,18,10.2 km,61
235,Dokki,13,7.1 km,35
202,giza,8,7.7,43
176,Giza,12,16.7,69
112,Zamalek,13,16.8,75
174,Giza,22,13.6,54
142,Nasr City,18,12.9,62
163,Giza,22,9.0,38
82,maadi,17,9.8,41
14,Dokki,18,-5,83
183,6 October,13,8.7,25
68,Nasr City,18,-5,61
217,6 October,17,8.1,30
242,Zamalek,12,7.2,38
178,Maadi,17,16.9,75
237,Nasr City,9,7.3,39
192,Giza,8,6.8,40
229,Maadi,18,2.9 km,17
86,Giza,15,6.5,29
291,Dokki,10,3.2,23
20,Maadi,12,12.8,40
119,Zamalek,16,17.6,76
134,Zamalek,18,1.1,10
283,6 October,13,4.5,20
116,Dokki,10,8.6,37
274,Giza,20,6.6,28
232,maadi,12,8.5,33
42,Zamalek,8,10.1,61
239,Giza,17,8.0 km,46
224,Zamalek,8,16.2,98
193,GIZA,12,5.1,23
4,Giza,16,8.2,35
245,Zamalek,22,14.7,67
25, 6 October,13,16.1,40
154,Nasr City,20,7.5,24
299,Giza,22,10.6 km,44
159,Giza,15,5.6,23
261,6 October,10,4.4,15
90,Zamalek,22,17.0,72
213,Nasr City,10,17.3,61
260,ZAMALEK,10,7.3,33
299,Giza,22,10.6 km,44
103,Dokki,22,2.8,15
212,Giza,7,10.1,46
73,Dokki,20,15.9,70
101,Giza,13,6.6,27
7,Giza,9,1.8,14
54, Dokki,18,5.1,30
30,Dokki,20,8.3,39
82,maadi,17,9.8,41
122, Zamalek,10,12.7,56
96,Giza,13,16.0,64
208,6 October,18,6.2,29
13,Maadi,15,11.0,35
273,Maadi,7,11.2,37
32,Nasr City,9,3.6,20
23,Giza,7,13.4,53
1,Maadi,8,7.7,39
85,Giza,16,8.7,41
128,Maadi,17,5.1 km,22
253,Dokki,13,2.1,15
266,Dokki,20,8.6,39
228,Nasr City,22,13.1,48
297,nasr city,16,3.7,16
180,Nasr City,22,1.5,13
288,Maadi,18,9.6,45
29,Nasr City,8,3.8,20
6,Giza,17,11.0,58
136, Giza,10,6.2,28
206,Nasr City,8,10.4,49
139,Zamalek,13,14.0,62
75, Maadi,10,10.3,35
33,Dokki,8,4.9,31
50,Zamalek,10,17.6,73
231,Zamalek,18,8.9,53
77,6 October,17,14.9,48
125,Giza,20,3.2,19
8,Dokki,16,3.0,15
69,Zamalek,20,11.1,46
`;
  Quest.projects.push({
    id: "rides",
    name: "The messy rides",
    time: "40 to 60 minutes",
    packages: ["pandas", "sqlite3"],
    goal: "314 rows from the ride app, typed in by many hands. The rides are invented, the mess is not: you will see the same in every company. Clean it, ask it questions with SQL, and teach it to guess how long a ride takes.",
    learn: ["Clean data with pandas", "Ask questions with SQL", "Train a first model and test it honestly"],
    files: { "rides.csv": CSV },
    guided: [
      {
        name: "Look before you touch",
        text: "Read <code>rides.csv</code> into a table called <code>df</code>, and look at the first rows. What looks strange?",
        start: "import pandas as pd\n\ndf = ...\ndf.head(10)",
        solution: 'import pandas as pd\n\ndf = pd.read_csv("rides.csv")\ndf.head(10)',
        hint: "pandas has a function that reads csv files. Its name says it: <code>pd.read_…</code>",
        check:
          'assert "df" in globals(), "There is no table called df yet. Run your cell first."\nassert hasattr(df, "shape"), "df is not a table yet. Replace the three dots."\nassert df.shape == (314, 5), f"The file has 314 rows and 5 columns, but df has {df.shape}."',
        why: "314 rows. Some distances say “km” behind the number, and some zones are written differently. You will repair both."
      },
      {
        name: "Every ride only once",
        text: "Some rows came in twice. Make a new table <code>rides</code> without the doubles.",
        start: 'print(df.duplicated().sum(), "rows are doubles")\n\nrides = ...\nlen(rides)',
        solution: 'print(df.duplicated().sum(), "rows are doubles")\n\nrides = df.drop_duplicates()\nlen(rides)',
        hint: "The method is called like what it does: drop the duplicates.",
        check:
          'assert "rides" in globals() and hasattr(rides, "columns"), "There is no table called rides yet. Run your cell."\nassert len(rides) != 314, "The doubles are still in. drop_duplicates() gives back a new table, so store it."\nassert len(rides) == 300, f"300 rides should be left, but there are {len(rides)}."',
        why: "14 rows were doubles. If they stay, these rides count twice in every average."
      },
      {
        name: "Numbers that are text",
        text: "The column <code>km</code> is text, because some rows say <code>12.9 km</code>. Turn it into numbers. Then write all zones the same way: no spaces around them, and big first letters.",
        start:
          'rides = rides.copy()\nrides["km"] = rides["km"].str.replace(...).astype(float)\nrides["zone"] = ...\nprint(rides["zone"].unique())\nrides.dtypes',
        solution:
          'rides = rides.copy()\nrides["km"] = rides["km"].str.replace(" km", "").astype(float)\nrides["zone"] = rides["zone"].str.strip().str.title()\nprint(rides["zone"].unique())\nrides.dtypes',
        hint: "<code>.str.replace(old, new)</code> works on a whole column. For the zones: <code>.str.strip()</code> takes the spaces away, <code>.str.title()</code> makes the big letters.",
        check:
          'assert str(rides["km"].dtype).startswith("float"), "km is still text. After taking out the letters, use .astype(float)."\nn = rides["zone"].nunique()\nassert n == 6, f"There should be 6 zones, but there are {n}. Look at spaces, and at big and small letters."\nassert abs(rides["km"].max() - 18) < 1, "The numbers changed. Take out only the letters."',
        why: "23 ways to write 6 zones. For a computer, “giza” and “Giza” are two different places."
      },
      {
        name: "Rides that cannot be true",
        text: "Nobody drives −5 km. Keep only rides with <code>km</code> above 0.",
        start: 'print(rides["km"].describe())\n\nrides = ...\nlen(rides)',
        solution: 'print(rides["km"].describe())\n\nrides = rides[rides["km"] > 0]\nlen(rides)',
        hint: "Put a question into the square brackets: <code>rides[ … ]</code> keeps the rows where the answer is True.",
        check:
          'assert (rides["km"] > 0).all(), "There are still rides with 0 km or less."\nassert len(rides) == 291, f"291 rides should be left, but there are {len(rides)}. Take out only the impossible ones."',
        why: "9 rides were impossible. Write down how many you take out, and why. Somebody will ask."
      },
      {
        name: "Ask with SQL",
        text: "Your boss asks: where do rides take longest for each km? The table is in a small database now. Finish the SQL: group by zone, slowest first.",
        start:
          'import sqlite3\ncon = sqlite3.connect(":memory:")\nrides.to_sql("rides", con, index=False)\n\nslow = pd.read_sql("""\n    SELECT zone, SUM(minutes) / SUM(km) AS per_km\n    FROM rides\n    GROUP BY ...\n    ORDER BY ...\n""", con)\nslow',
        solution:
          'import sqlite3\ncon = sqlite3.connect(":memory:")\nrides.to_sql("rides", con, index=False)\n\nslow = pd.read_sql("""\n    SELECT zone, SUM(minutes) / SUM(km) AS per_km\n    FROM rides\n    GROUP BY zone\n    ORDER BY per_km DESC\n""", con)\nslow',
        hint: "One row for each zone: <code>GROUP BY zone</code>. The largest first: <code>ORDER BY per_km DESC</code>.",
        check:
          'assert "slow" in globals() and hasattr(slow, "columns"), "There is no table called slow yet. Run your cell."\nassert len(slow) == 6, f"One row for each zone would be 6 rows, but there are {len(slow)}. Look at GROUP BY."\nassert slow.iloc[0]["zone"] != "6 October", "This is the fastest zone. The slowest should stand on top: add DESC."\nassert slow.iloc[0]["zone"] == "Zamalek", "The table is not sorted by per_km, the largest first."',
        why: "Zamalek: more than 5 minutes for each km. 6 October: a little over 3. This is an answer your boss can use."
      },
      {
        name: "Train, and test honestly",
        text: "Teach a line on the first 200 rides, and measure it on the others, which it has never seen. <code>mae</code> should be the average mistake in minutes.",
        start:
          'import numpy as np\n\ntrain = rides[rides["ride_id"] <= 200]\ntest = rides[rides["ride_id"] > 200]\n\nper_km, start = np.polyfit(train["km"], train["minutes"], 1)\nguess = ...\nmae = (test["minutes"] - guess).abs().mean()\n\nprint(f"{per_km:.1f} minutes per km, {start:.1f} to start")\nprint(f"wrong by {mae:.1f} minutes on average")',
        solution:
          'import numpy as np\n\ntrain = rides[rides["ride_id"] <= 200]\ntest = rides[rides["ride_id"] > 200]\n\nper_km, start = np.polyfit(train["km"], train["minutes"], 1)\nguess = test["km"] * per_km + start\nmae = (test["minutes"] - guess).abs().mean()\n\nprint(f"{per_km:.1f} minutes per km, {start:.1f} to start")\nprint(f"wrong by {mae:.1f} minutes on average")',
        hint: "The line you know from “Teach a line”: km times the first number, plus the second. Use the km of <code>test</code>.",
        check:
          'assert "mae" in globals(), "There is no variable mae yet. Run your cell."\nassert isinstance(mae, float), "mae should be one number."\nassert mae < 17, f"Your model is wrong by {mae:.1f} minutes. Always guessing the average would be just as good. Use per_km and start."\nassert 6.2 < mae < 7.2, f"mae is {mae:.1f}, but it should be about 6.7. Did you use the test rides, not the training rides?"',
        why: "Wrong by about 6.7 minutes. If you always guessed the average, it would be 17.8. So the model has learned something, and you proved it on rides it never saw."
      }
    ],
    brief:
      "The same file, and nobody tells you how. Your boss wants four things by tonight. Use pandas or SQL, whatever you like. The names matter, because the check looks for them.",
    goals: [
      [
        "<code>rides</code>: the clean table. No doubles, km as a number above 0, six zones",
        'assert "rides" in globals() and hasattr(rides, "columns"), "no table called rides yet"\nassert not rides.duplicated().any(), "there are still doubles in it"\nassert str(rides["km"].dtype).startswith(("float", "int")), "km is still text"\nassert (rides["km"] > 0).all(), "there are still impossible distances"\nassert rides["zone"].nunique() == 6, f"there are {rides[\'zone\'].nunique()} zones, not 6"\nassert len(rides) == 291, f"it has {len(rides)} rows. Did you take out too much, or too little?"'
      ],
      [
        "<code>slowest</code>: the name of the zone with the most minutes per km",
        'assert "slowest" in globals(), "no variable slowest yet"\nassert str(slowest).strip().title() == "Zamalek", f"{slowest} is not the slowest"'
      ],
      [
        "<code>rush</code>: how many percent longer a km takes at 8, 9, 17 and 18 o’clock than at other hours",
        'assert "rush" in globals(), "no variable rush yet"\nr = rides[rides["hour"].isin([8, 9, 17, 18])]; o = rides[~rides["hour"].isin([8, 9, 17, 18])]\nw = [((r["minutes"].sum() / r["km"].sum()) / (o["minutes"].sum() / o["km"].sum()) - 1) * 100, ((r["minutes"] / r["km"]).mean() / (o["minutes"] / o["km"]).mean() - 1) * 100]\nassert float(rush) > 1.5, "give it in percent, for example 20, not 0.2"\nassert min(w) - 2 <= float(rush) <= max(w) + 2, f"{float(rush):.0f} percent is not right. Compare minutes per km in both groups"'
      ],
      [
        "<code>mae</code>: train on rides up to 200, test on the rest, and get below 5 minutes. A line on km alone gives 6.7",
        'assert "mae" in globals(), "no variable mae yet"\nassert float(mae) > 1, "this is too good to be true. Do you test on the training rides?"\nassert float(mae) < 5, f"{float(mae):.1f} minutes. Zone and hour also decide how long it takes"'
      ]
    ],
    freeStart: ['import pandas as pd\n\ndf = pd.read_csv("rides.csv")\ndf.head()', ""]
  });
})();
