---
layout: default
nav_key: home
permalink: /
title: "The Fracturing"
hide_title: true
---
{% assign last = site.data.sessions | last %}
{% assign open = site.data.jobs | where: "state", "open" %}

<section class="now">
<p class="now-label">Right now</p>
<h1>{{ site.data.now.date }}</h1>
<p>The band is in <a href="{{ site.data.now.where_link | relative_url }}">{{ site.data.now.where }}</a>. {% include linked.html text=site.data.now.text inline=true %}</p>
</section>

<h2 id="last-time">Last time</h2>

<div class="last-session">
<h3><a href="{{ '/sessions/' | relative_url }}#session-{{ last.number }}">Session {{ last.number }}: {{ last.title }}</a></h3>
<p>{% include linked.html text=last.recap inline=true %}</p>
<p class="more"><a href="{{ '/sessions/' | relative_url }}#session-{{ last.number }}">See exactly what happened</a> <a href="{{ '/sessions/' | relative_url }}">All sessions</a> <a href="{{ '/timeline/' | relative_url }}">Timeline</a></p>
</div>

<div class="home-columns">
<section>
<h2 id="to-do">On your plate</h2>
<ul class="home-list">{% for j in open %}
<li><a href="{{ '/jobs/' | relative_url }}#{{ j.id }}">{{ j.name }}</a> {% include tag.html of=j kind="jobs" %}</li>{% endfor %}
</ul>
<p class="more"><a href="{{ '/jobs/' | relative_url }}">Jobs and debts</a></p>
</section>
<section>
<h2 id="new-mysteries">Newest mysteries</h2>
{% assign recent = site.data.mysteries | sort: "session" | reverse %}{% assign shown = 0 %}
<ul class="home-list">{% for m in recent %}{% unless m.answered or shown == 6 %}{% assign shown = shown | plus: 1 %}
<li><a href="{{ '/mysteries/' | relative_url }}#{{ m.id }}">{{ m.name }}</a> <span class="entry-note">Session {{ m.session }}</span></li>{% endunless %}{% endfor %}
</ul>
<p class="more"><a href="{{ '/mysteries/' | relative_url }}">All mysteries</a></p>
</section>
</div>

<h2 id="the-band">The band</h2>

<div class="card-grid band-grid">{% for c in site.data.band %}
<div class="card card-link"><h3><a href="{{ '/band/' | relative_url }}#{{ c.id }}">{{ c.name }}</a></h3><p>{{ c.build }}</p></div>{% endfor %}
</div>

<h2 id="look-up">Look something up</h2>

<div class="card-grid">
<div class="card card-link"><h3><a href="{{ '/npcs/' | relative_url }}">People</a></h3><p>Everyone worth remembering, and where you met them.</p></div>
<div class="card card-link"><h3><a href="{{ '/coppervane/' | relative_url }}">Coppervane</a></h3><p>Home base, with the map.</p></div>
<div class="card card-link"><h3><a href="{{ '/items/' | relative_url }}">Notable Possessions</a></h3><p>What you're carrying and what it does.</p></div>
<div class="card card-link"><h3><a href="{{ '/world/' | relative_url }}">The World</a></h3><p>Eluamahina and Fallmark, with the map.</p></div>
<div class="card card-link"><h3><a href="{{ '/table/' | relative_url }}">House Rules</a></h3><p>What we play differently.</p></div>
<div class="card card-link"><h3><a href="{{ '/characters/' | relative_url }}">New Players</a></h3><p>Joining the campaign, or making a new character.</p></div>
</div>
