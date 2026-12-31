---
layout: default
nav_key: band
permalink: /band/
title: "The Band"
subtitle: "Four names, one crest, and a space where the name goes"
---

<div class="band-head">
{% include crest.html %}
<div>
<p>Four strangers took a job at a mill on the 8th of Meltmonth and haven't split up since. <a href="{{ '/npcs/#perrin-hallow' | relative_url }}">Perrin Hallow</a> has put their names and their crest on a board over the bar of the <a href="{{ '/coppervane/#cracked-anvil' | relative_url }}">Cracked Anvil</a>. The band's own name is still blank.</p>
<p class="chips"><span class="chips-label">Standing</span> <a href="{{ '/band-life/#the-reputation-ladder' | relative_url }}">Local</a> <span class="chips-label">Home base</span> <a href="{{ '/coppervane/' | relative_url }}">Coppervane</a></p>
<p>Coppervane knows them as the ones who killed the Firwood Caller.</p>
</div>
</div>

{% for c in site.data.band %}
<section class="hero" id="{{ c.id }}">
<h2>{{ c.name }}</h2>
<p class="hero-build">{{ c.build }}, level {{ c.level }}</p>
{% include linked.html text=c.text %}
{% if c.marks %}<h3>Marks so far</h3>
<ul>{% for m in c.marks %}<li>{% include linked.html text=m inline=true %}</li>{% endfor %}</ul>{% endif %}
{% assign held = site.data.items | where: "holder", c.id %}{% if held.size > 0 %}<p class="chips"><span class="chips-label">Carries</span> {% for i in held %}<a href="{{ '/items/' | relative_url }}#{{ i.id }}">{{ i.name }}</a> {% endfor %}</p>{% endif %}
</section>
{% endfor %}

<h2 id="shared">Shared or unclaimed</h2>
<p class="chips">{% for i in site.data.items %}{% unless i.holder %}<a href="{{ '/items/' | relative_url }}#{{ i.id }}">{{ i.name }}</a> {% endunless %}{% endfor %}</p>
