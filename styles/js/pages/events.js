/* ==================================================================== */
/* Import Charadex
======================================================================= */
import { charadex } from '../charadex.js';


/* ==================================================================== */
/* Load
======================================================================= */
document.addEventListener("DOMContentLoaded", async () => {
  
  let dex = await charadex.initialize.page(
    null,
    charadex.page.events,
    null,
    async (listData) => {

      console.log("LIST DATA:", listData); 
      if (listData.type == 'profile') {
        // we are viewing the content of the event chapter

        $('#main-container').css('height','auto');
        $('#anchor-nav').show();

        let chapter = listData.profileArray[0];

        // -------------------------- //
        // get character info
        // ---------------------------//
        // we do this because there could be any number of characters participating
        // in an event. Just easier to grab them all...
        let characters = {};
        let characterData = await charadex.importSheet('characters');
        for (const character of characterData) {
          let id = charadex.tools.scrub(character.name);
          // make character profile url
          let charLink = charadex.url.addUrlParameters(
            charadex.url.getPageUrl(charadex.page.masterlist.sitePage),
            { profile: id });
          
          // characters holds character information for sprites and stuff
          characters[id] = {};

          // add the character profile related items
          characters[id]['characterlink'] = charLink;
          let icon = document.createElement('i');
          if (character.icon) {
            icon.classList.add(...character.icon.split(' '));
            icon.style.color = character.rolecolor;
          }
          characters[id]['icon'] = icon.cloneNode();
          characters[id]['color'] = character.rolecolor;
        }

        console.log("CHARACTERS:", characters);
        
        // -------------------------- //
        // get posts
        // ---------------------------//
        if (charadex.tools.checkArray(chapter.posts)) {
          let posts = await charadex.initialize.page(
            chapter.posts,
            charadex.page.events.relatedData['posts'],
          );
          console.log('Initialized event posts!');

          // Set the characters' display
          let characterLinkElements = document.querySelectorAll('.characterlink');
          characterLinkElements.forEach((element,ix) => {
            if (element.text) {
              const name = element.text;
              const id = charadex.tools.scrub(name);

              element.href = characters[id]['characterlink'];
              element.setAttribute('target', '_blank');
              element.appendChild(characters[id]['icon'].cloneNode());
            }
          });
          console.log('Added character information!');

          // Adjustments to posts
          let postElements = document.querySelectorAll('.post');
          postElements.forEach((element, ix) => {
            // set permalink anchors on the timestamps
            element.id =  `post-${ix}`;
            let timestampElement = element.querySelector('.timestamp');
            timestampElement.href = `#post-${ix}`;
            // set the characters' display tags
            let characterLinkElement = element.querySelector('.characterlink');
            if (characterLinkElement.text) {
              const name = characterLinkElement.text;
              const id = charadex.tools.scrub(name);
              
              characterLinkElement.href = characters[id]['characterlink'];
              characterLinkElement.setAttribute('target', '_blank');
              characterLinkElement.prepend(characters[id]['icon']);

              // let's also color their text...
              // here is the span class for dialogue
              let speechTemplate = document.createElement('span');
              speechTemplate.classList.add('speech');
              speechTemplate.style.color = characters[id]['color'];

              // replacement function
              function colorSpeech(dialogue) {
                let dialogueSpan = speechTemplate.cloneNode();
                dialogueSpan.textContent = dialogue;
                return dialogueSpan.outerHTML;
              }

              // we want to target the content
              let contentElement = element.querySelector('.content');
              let queryTargets = ['p', 'li', 'blockquote'];
              for (const ix in queryTargets) {
                let childElements = contentElement.querySelectorAll(queryTargets[ix]);
                childElements.forEach((element, ix) => {
                  element.innerHTML = element.textContent.replaceAll(/“|"(.*?)"|”/g, colorSpeech);
                })
              }
            } // end of 'if there is a character'
          });
          console.log('Formatted posts!');
        }
        // “|"(.*?)"|”
      }
    });

    charadex.tools.loadPage('.softload', 100);
});
