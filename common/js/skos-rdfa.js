
function rdfAnnotateSkosTerms(config, document, utils) {
	const baseIri = config.latestVersion;
	const vocabBaseIri = baseIri.endsWith('/') ? baseIri.substring(0, baseIri.length -1) + '#' : baseIri;
	if (!vocabBaseIri.match(/[/#/]$/)) {
		utils.showWarning('vocabBaseIri must end with "/" or "#"');
		return;
	}
	const vocabularies = document.querySelectorAll('section[id].vocabulary');
	let termCount = 0;
	for (const vocabulary of vocabularies) {
		const parent = vocabulary.closest('section:has(h2 code)');
		if (parent === null) {
			continue;
		}
		vocabulary.setAttribute('resource', `${vocabBaseIri}${vocabulary.id}`);
		vocabulary.setAttribute('typeof', 'skos:ConceptScheme');
		const heading = vocabulary.querySelector('h3');
		heading.setAttribute('property', 'dc:title');
		if (heading.lastChild.textContent === 'Vocabulary') {
			const code = parent.querySelector('h2 code');
			const propname = code.textContent;
			heading.setAttribute('content', `The ${propname} vocabulary`);
		} else {
			heading.setAttribute('content', heading.lastChild.textContent);
		}
		const terms = vocabulary.querySelectorAll('section[id].term');
		for (const term of terms) {
			term.setAttribute('rev', 'skos:inScheme');
			term.setAttribute('resource', `${vocabBaseIri}${term.id}`);
			term.setAttribute('typeof', 'skos:Concept');
			const heading = term.querySelector('h4') || term.querySelector('h5');
			if (heading) {
				const text = heading.lastChild;
				if (text.nodeType == text.TEXT_NODE) {
					const span = document.createElement('span');
					span.setAttribute('property', 'skos:notation');
					span.setAttribute('datatype', 'xsd:string');
					const m = text.nodeValue.match(/^(\S+)( .+)/);
					if (m !== null) {
						span.textContent = m[1];
						text.nodeValue = m[2];
						heading.insertBefore(span, text);
						if (m[2].match(/\s*\(deprecated\)/)) {
							const meta = document.createElement('meta');
							meta.setAttribute("property", 'owl:deprecated');
							meta.setAttribute("content", 'true');
							meta.setAttribute("datatype", 'xsd:boolean');
							term.appendChild(meta);
						}
					} else {
					  span.appendChild(text);
					  heading.appendChild(span);
					}
				}
				const p = term.querySelector('p:not(.note):not(.synonym)');
				if (p) {
					p.setAttribute('property', 'skos:definition');
				}
				const note = term.querySelector('div.note > div:not(.marker):has(p)');
				if (note) {
					note.setAttribute('property', 'skos:note');
				}
				termCount++;
			}
		}
	}
	if (termCount === 0) {
	  utils.showWarning('No vocabulary terms where found. Has the markup structure changed?');
	}
}
