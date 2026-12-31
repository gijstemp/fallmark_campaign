---
layout: default
nav_key: timeline
permalink: /timeline/
title: "Timeline"
subtitle: "Every day so far, and the four hundred years before them"
---
{% assign t = site.data.timeline %}
It's **{{ site.data.now.date }}**. For how the months and weekdays work, see [the calendar]({{ '/calendar/' | relative_url }}).

<nav class="toc" aria-label="On this page"><ul><li><a href="#the-story-so-far">The story so far</a></li><li><a href="#coming-up">Coming up</a></li><li><a href="#before-the-band">Before the band</a></li></ul></nav>

<h2 id="the-story-so-far">The story so far</h2>

<ol class="timeline">{% for d in t.days %}
<li><h3 id="{{ d.month | slugify }}-{{ d.day }}">{{ d.weekday }}, {{ d.month }} {{ d.day }}</h3>
{% for e in d.events %}<p>{% include linked.html text=e inline=true %}</p>
{% endfor %}<p class="chips">{% for n in d.sessions %}<a href="{{ '/sessions/' | relative_url }}#session-{{ n }}">Session {{ n }}</a> {% endfor %}</p></li>{% endfor %}
</ol>

<h2 id="coming-up">Coming up</h2>

<dl class="dates">{% for a in t.ahead %}
<div><dt>{{ a.when }}</dt><dd>{% include linked.html text=a.text inline=true %}</dd></div>{% endfor %}
</dl>

<h2 id="before-the-band">Before the band</h2>

<ol class="timeline">{% for h in t.history %}
<li><h3>{{ h.name }}</h3><p class="timeline-when">{{ h.when }}</p>
<p>{% include linked.html text=h.text inline=true %}</p></li>{% endfor %}
</ol>
