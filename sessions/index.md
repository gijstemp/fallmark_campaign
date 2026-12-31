---
layout: default
nav_key: sessions
permalink: /sessions/
title: "Session Recaps"
subtitle: "Newest first. Open a recap for the plain facts."
---

{% assign newest = site.data.sessions | reverse %}
<nav class="jump-list" aria-label="Jump to a session">
<span class="chips-label">Jump to</span>
{% for s in newest %}<a href="#session-{{ s.number }}" title="{{ s.title | escape }}">{{ s.number }}</a>
{% endfor %}</nav>

<div class="session-list">
{% for s in newest %}{% include session.html session=s %}
{% endfor %}</div>
