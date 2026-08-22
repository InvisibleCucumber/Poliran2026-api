export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Health check
    if (url.pathname === "/") {
      return new Response(
        JSON.stringify({
          status: "ok",
          service: "poliran-api"
        }),
        {
          headers: {
            "Content-Type": "application/json"
          }
        }
      );
    }

    // Get students from Baserow
    if (url.pathname === "/students" && request.method === "GET") {
      if (!env.BASEROW_TOKEN || !env.BASEROW_TABLE_ID) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "Baserow environment variables are not configured"
          }),
          {
            status: 500,
            headers: {
              "Content-Type": "application/json"
            }
          }
        );
      }

      const baserowUrl =
        `https://api.baserow.io/api/database/rows/table/` +
        `${env.BASEROW_TABLE_ID}/?user_field_names=true`;

      try {
        const response = await fetch(baserowUrl, {
          method: "GET",
          headers: {
            "Authorization": `Token ${env.BASEROW_TOKEN}`,
            "Content-Type": "application/json"
          }
        });

        const data = await response.json();

        if (!response.ok) {
          return new Response(
            JSON.stringify({
              success: false,
              error: "Baserow API error",
              details: data
            }),
            {
              status: response.status,
              headers: {
                "Content-Type": "application/json"
              }
            }
          );
        }

        return new Response(
          JSON.stringify({
            success: true,
            count: data.count,
            students: data.results
          }),
          {
            headers: {
              "Content-Type": "application/json"
            }
          }
        );
      } catch (error) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "Failed to connect to Baserow",
            details: error.message
          }),
          {
            status: 500,
            headers: {
              "Content-Type": "application/json"
            }
          }
        );
      }
    }

    return new Response(
      JSON.stringify({
        error: "Route not found"
      }),
      {
        status: 404,
        headers: {
          "Content-Type": "application/json"
        }
      }
    );
  }
};
