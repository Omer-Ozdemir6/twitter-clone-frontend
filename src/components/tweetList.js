import React, { useState, useEffect } from 'react';
import axios from 'axios';



const TweetList = () => {
    const[tweets, setTweets] = useState

    useEffect(() => {
        const token = btoa("omer:password123");

        axios.get('http://localhost:3000/tweet', {
            headers: {'Authorization': `Basic ${token}`}
        })
        .then(response => { setTweets(response.data) })
        .catch(error => { console.error('Error fetching tweets:', error) });
    }, []);

    return (
        <div>
            <h2>Tweet Akışı</h2>
            {tweets.map(tweet => (
                <div key={tweet.id} style={{border: "1px solid #ccc", margin: "10px", padding: "10px"}}>
                    <strong>@{tweet.username}</strong>
                    <p>{tweet.content}</p>
                    <small>{new Date(tweet.createdAt).toLocaleString()}</small>
                </div>
            ))}
        </div>
    );
}

export default TweetList;