import apis from "../apis";

function survey_token(token: string) {
  const pieces: string[] = token.split('.');
  const payload: {exp: number} = JSON.parse(atob(pieces[1]));
  const time_of_expiral = payload.exp;
  const time_now = Math.floor(Date.now()/1000);
  const time_after_5_minutes = time_now + 5 * 60;
  if (time_of_expiral > time_now) {
    if (time_of_expiral <= time_after_5_minutes) {
      apis.renew(token).then(newToken => {
        self.postMessage({nigger: newToken});
      }).catch(_ => {
        console.error('Yoshi sad because no renewing tokens...');
      });
    } else {
      setTimeout(() => survey_token(token), 5 * 60000);
    }
  }
}

self.onmessage = function(e) {
  survey_token(e.data.token);
}
