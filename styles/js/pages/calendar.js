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
    charadex.page.calendar,
    null,
    (listData) => {
      const month = ["January","February","March","April","May","June","July","August","September","October","November","December"];
      let eventArray = listData["array"];
      // month and year from url arguments
      let monthParameter = charadex.url.getUrlParameters().get('month');
      let yearParameter = charadex.url.getUrlParameters().get('year');

      // default to today if there is none
      if (!monthParameter || !yearParameter) {
        let currentDate = new Date();
        monthParameter = currentDate.getMonth();
        yearParameter = currentDate.getFullYear();
      }

      console.log(`Month: ${month[monthParameter]} - Year: ${yearParameter}`)

      document.getElementById("month").textContent = `${month[monthParameter]} ${yearParameter}`;

      // this is how 'wide' a single day on the calendar is, % wise...
      const dayWidth = 100 / 7;

      // get the day of the first date of the month
      // The getDay() method returns the day of the week (0 to 6) of a date
      const firstDayOfMonth = new Date(yearParameter, monthParameter, 1).getDay();
      // get the number of days in the month
      const lengthOfMonth = new Date(yearParameter, monthParameter, 0).getDate()+1;
      // count the weeks
      const weeksInMonth = Math.ceil((firstDayOfMonth + lengthOfMonth) / 7);

      console.log(`First Day: ${firstDayOfMonth} - Length: ${lengthOfMonth} - Weeks: ${weeksInMonth}`);
      
      // TODO:
      // ok we're starting from here
      // first, iterate by weeks
      // create the basic template
      // and add the width to the elements as we go!

      // create the "track" array...
      //   this is an array of tracks, which is one ribbon-like
      //   row in the calendar that holds events. there may be
      //   multiple tracks, hence why it is  a list of dicts.
      // we are going to init this with blank space to fill up to
      // the first actual day of the month.
      let trackArray = [
        [
          {
            'eventIndex': null,
            'duration': firstDayOfMonth * dayWidth
          },
        ],
      ];

      // for every day of the month...
      for (let d = 1; d <= lengthOfMonth; d++) {
        let checkedDateStart = new Date(yearParameter, monthParameter, d);
        let checkedDateEnd = new Date(yearParameter, monthParameter, d, 23, 59, 59, 99);
        // create an array with same number of spots as the track Array
        let trackFilled = new Array(trackArray.length);
        // for every event...
        for (let ex = 0; ex < eventArray.length; ex++) {
          // check if the event takes place on this day
          let startDate = new Date(eventArray[ex]['start']);
          let endDate = new Date(eventArray[ex]['end']);

          console.log(`BOD ${checkedDateStart} is after ${startDate} & before ${endDate} OR EOD ${checkedDateEnd} is after ${startDate} & before ${endDate}?`)
          if ((checkedDateStart >= startDate && checkedDateStart <= endDate) || ((checkedDateEnd >= startDate && checkedDateEnd <= endDate))) {
            console.log(`Event ${eventArray[ex]["title"]} is on ${checkedDateStart.getDate()}`);
            // the event is underway on this day!
            // let's check all the tracks to see if it's ongoing
            // and add it if it is!
            let ongoingAdded = false;
            for (let tx = 0; tx < trackArray.length; tx++) {
              // if the event is ongoing, add it to the existing track
              if (trackArray[tx][trackArray[tx].length-1]['eventIndex'] == ex) {
                // if it's sunday, start over!
                if (d % 7 == 0) {
                  trackArray[tx].push({
                    'eventIndex': ex,
                    'duration': dayWidth
                  });
                } else {
                  trackArray[tx][trackArray[tx].length-1]['duration'] += dayWidth;
                }
                trackFilled[tx] = true;
                ongoingAdded = true;
                console.log(`Ongoing event added to track ${tx}.`)
                break;
              }
            }
            // this is a new event, add it to the first available track
            if (!ongoingAdded) {
              let eventAdded = false;
              for (let tx = 0; tx < trackArray.length; tx++) {
                // if the track is free, add it to the track
                if (trackArray[tx][trackArray[tx].length-1]['eventIndex'] == null) {
                  trackArray[tx].push({
                    'eventIndex': ex,
                    'duration': dayWidth
                  });
                  trackFilled[tx] = true;
                  eventAdded = true;
                  console.log(`New event added to track ${tx}.`)
                  break;
                }
              }
              // no space in the tracks... make a new track
              if (!eventAdded) {
                // also add blank space before the actual event
                trackArray.push([
                  [
                    {
                      'eventIndex': null,
                      'duration': firstDayOfMonth * dayWidth + (d - 1) * dayWidth
                    },
                    {
                      'eventIndex': ex,
                      'duration': dayWidth
                    },
                  ],
                ]);
                console.log(`No space in track, adding a new track.`)
                trackFilled.push(true);
              } // eventAdded
            } // eventOngoing
          } // if event is valid
        } // event array

        // we've checked all the events. now fill empty space in the tracks!
        for (let tx = 0; tx < trackArray.length; tx++) {
          // there shouldn't be any non-event tracks left...
          if (!trackFilled[tx]) {
            if (trackArray[tx][trackArray[tx].length-1]['eventIndex'] != null) {
              console.log('ERROR: Error while building calendar. Track Array event misfilled.');
            }
            trackArray[tx][trackArray[tx].length-1]['duration'] += dayWidth;
            console.log(`Track ${tx} is empty, filling blank.`)
          }
        }
      } // every day of the month

      console.log(trackArray)
      // now, we can generate the html...
      let calendarHTML = document.getElementById('calendar');
      // grab templates
      let weekNumberTemplate = document.getElementById("week");
      let dayNumberTemplate = document.getElementById("dayNumber");

      let weekContentTemplate = document.getElementById("weekContent");
      let trackTemplate = document.getElementById("track");
      let eventTemplate = document.getElementById("event");

      let dayOfMonth = -firstDayOfMonth;
      for (let w = 0; w < weeksInMonth; w++) {
        // fill the week number row
        let weekHTML = weekNumberTemplate.cloneNode(false);
        for (let dayOfWeek = 1; dayOfWeek <= 7; dayOfWeek++) {
          let dayNumber = dayNumberTemplate.cloneNode(true);
          // If the day is a real day (not an empty day) replace the number
          dayOfMonth++;
          if (dayOfMonth > 0 && dayOfMonth <= lengthOfMonth) {
            dayNumber.textContent = dayOfMonth;
          } else {
            dayNumber.textContent = '';
          }
          weekHTML.appendChild(dayNumber);
        } // end of week's day numbers
        calendarHTML.appendChild(weekHTML);
        // fill the week content
        let contentHTML = weekContentTemplate.cloneNode(false);
        console.log(trackArray)
        for (let tx in trackArray) {
          let trackHTML = trackTemplate.cloneNode(false);
          for (let e in trackArray[tx]) {
            const eventIndex = trackArray[tx][e]["eventIndex"]
            if (eventIndex) {
              let eventHTML = eventTemplate.cloneNode(true);
              if (eventArray[eventIndex]["link"]) {
                eventHTML.setAttribute("target", "_blank");
                eventHTML.setAttribute("href", eventArray[eventIndex]["link"]);
              }
              eventHTML.style.width = `${trackArray[tx][e]["duration"]}%`;
              let startTime = new Date(eventArray[trackArray[tx][e]["eventIndex"]]["start"])
              let timeSuffix = 'AM';
              let startHours = startTime.getHours()
              if (startHours > 12) {
                startHours -= 12;
                timeSuffix = 'PM';
              }
              let startText = `${startHours}:${("00" + startTime.getMinutes()).slice(-2)} ${timeSuffix}`
              eventHTML.querySelector(".start").textContent = startText;
              eventHTML.querySelector(".title").textContent = eventArray[eventIndex]["title"];
              trackHTML.appendChild(eventHTML);
            } else {
              let eventHTML = document.createElement("div");
              eventHTML.classList.add("m-1");
              eventHTML.style.width = `${trackArray[tx][e]["duration"]}%`;
              trackHTML.appendChild(eventHTML);
            }
          }
        contentHTML.appendChild(trackHTML);
        }
        calendarHTML.appendChild(contentHTML);
        calendarHTML.appendChild(document.createElement("hr"));
      }
    });

  charadex.tools.loadPage('.softload', 100);
});